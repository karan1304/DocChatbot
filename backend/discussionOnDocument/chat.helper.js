const { standaloneQuestionTemplate, answerTemplate } = require("./chat.templates");
const { PromptTemplate } = require("@langchain/core/prompts");
const { ChatGoogleGenerativeAI } = require("@langchain/google-genai");
const { MongoClient } = require("mongodb");
const {
  MongoDBAtlasVectorSearch,
} = require("@langchain/mongodb");
const {
  GoogleGenerativeAIEmbeddings,
} = require("@langchain/google-genai");
const{ StringOutputParser } = require("@langchain/core/output_parsers");
const { RunnablePassthrough, RunnableSequence }  = require("@langchain/core/runnables");
const env = require('../src/config/env');

// step1:- setup an LLM first
const googleApiKey = env.GOOGLE_GEMINI_API_KEY;
const mongoDbUrl = env.MONGODB_URL;
const model = env.MODEL


// temperature 
const llm = new ChatGoogleGenerativeAI({
    model: model,
    apiKey: googleApiKey,
})

const combineDocuments = (docx) =>
{
    return docx.map((doc)=>doc.pageContent).join("\n\n");
}

const conversation = async(question, convHistory=[])=>
{
    const retriever = await createRetriever();
    // Prompts
    const standaloneQuestionPrompt = PromptTemplate.fromTemplate(standaloneQuestionTemplate);
    const answerPrompt = PromptTemplate.fromTemplate(answerTemplate);
    
    // Chains
    const standaloneQuestionChain = standaloneQuestionPrompt.pipe(llm).pipe(new StringOutputParser());
    const retrieverChain = RunnableSequence.from([
        prevResult => prevResult.standalone_question,
        retriever,
        combineDocuments
    ])
    const answerChain = answerPrompt.pipe(llm).pipe(new StringOutputParser());  

    const chain = RunnableSequence.from([
        {
            standalone_question : standaloneQuestionChain,
            original_input: new RunnablePassthrough()
        },
        {
            context:retrieverChain,
            question:({original_input})=> original_input.question,
            conv_history: ({original_input})=> original_input.conv_history
        },
        answerChain
    ])


    const response = await chain.invoke({ question, conv_history:formatConvHistory(convHistory)});
    return response;
}

const createRetriever = async() =>
{
    const client =  new MongoClient(mongoDbUrl);
    
    // create embeddings for the documents
    const embeddings = new GoogleGenerativeAIEmbeddings({
        apiKey: googleApiKey,
        model: "gemini-embedding-001",
    }); 

    await client.connect();
    console.log("Connected to MongoDB Atlas");

    // access the database and collection
    const collection =  client.db("rag_database").collection("documents");

    const vectorStoreConfig = {
        collection,
        indexName: "vector_index",
        textKey: "content",
        embeddingKey: "embedding",
    };

    const vectorStore = new MongoDBAtlasVectorSearch(
        embeddings,
        vectorStoreConfig
    );

    const retriever = vectorStore.asRetriever();
    return retriever;
}

const formatConvHistory = (messages) => 
{
    return messages?.map((message,i)=>{
        if(i%2==0)
        {    return `Human: ${message}`}
        else{
            return `AI: ${message}`
        }
    }).join('\n')
}

module.exports = {
    conversation,
    formatConvHistory
}
