const fs = require("fs");
const { PDFParse } = require("pdf-parse");
const mammoth = require("mammoth");
const Tesseract = require("tesseract.js");
const env = require('../src/config/env');
const { RecursiveCharacterTextSplitter } =  require("@langchain/textsplitters");
const {
  GoogleGenerativeAIEmbeddings,
} = require("@langchain/google-genai");
const { MongoClient } = require("mongodb");
const {
  MongoDBAtlasVectorSearch,
} = require("@langchain/mongodb");

const readPdfFile = async(file) => 
{
    // Get uploaded PDF path
    const filePath = file.path;
    // Read PDF as Buffer
    const pdfBuffer = fs.readFileSync(filePath);
    // Extract PDF text
    const parser = new PDFParse({ data: pdfBuffer });
    try {
        const pdfData = await parser.getText();
        return pdfData.text;
    } finally {
        await parser.destroy();
    }
}

const readTextFile = (file) =>
{
  return fs.readFileSync(file.path, "utf8");
}

const readWordFile = async(file) =>
{
  // Get uploaded Word file path
  const filePath = file.path;
  // Extract text from DOCX
  const result = await mammoth.extractRawText({
    path: filePath,
  });
  // Extracted text
  const extractedText = result.value;
  return extractedText;
}

const readImageFile = async(file) =>
{
    // Get uploaded image path
    const imagePath = file.path;
    // Extract text using OCR
    const result = await Tesseract.recognize(
      imagePath,
      "eng",
      {
        logger: (info) => console.log(info),
      }
    );

    const extractedText = result.data.text;
    return extractedText;
}

const uploadFileContentToAtlasVectorStore = async(fileContent) =>
{
  // Implement the logic to upload the file content to Atlas Vector Store
  const splitter = new RecursiveCharacterTextSplitter({
    chunkSize: 500,
    chunkOverlap: 50,  
  });

  // create documents from the file content
  const chunks = await splitter.createDocuments([fileContent]);

  // create embeddings for the documents
  const embeddings = new GoogleGenerativeAIEmbeddings({
      apiKey: env.GOOGLE_GEMINI_API_KEY,
      model: "gemini-embedding-001",
    });

  // create mongodb client
  const client =  new MongoClient(env.MONGODB_URL);

  await client.connect();
  console.log("Connected to MongoDB Atlas");

  // access the database and collection
  const collection =  client.db("rag_database").collection("documents");

  // 5. Configure MongoDB Vector Store
  const vectorStoreConfig = {
    collection,
    indexName: "vector_index",
    textKey: "content",
    embeddingKey: "embedding",
  };

  // 6. Store chunks and embeddings
 const vectorStore = await MongoDBAtlasVectorSearch.fromDocuments(
    chunks,
    embeddings,
    vectorStoreConfig
  )

  if(vectorStore)
  {
    console.log("Documents stored successfully!");
    return true;
  }
  console.log("Failed to store documents.");
  return false;
}


module.exports = {
    readPdfFile,
    readTextFile,
    readWordFile,
    readImageFile,
    uploadFileContentToAtlasVectorStore
}
