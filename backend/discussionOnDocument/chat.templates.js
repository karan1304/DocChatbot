
const standaloneQuestionTemplate = `
You are an expert at rewriting user questions into standalone questions.

Your task is to convert the given question into a clear, self-contained question that can be understood without referring to previous conversation messages.

Follow these instructions:

1. If the question depends on previous conversation history, use the relevant information to make it self-contained.
2. Resolve references such as "it", "that", "this", "they", and "those" using the conversation history.
3. Preserve the original meaning and intent of the user's question.
4. Do not add new information, assumptions, or details that the user did not provide.
5. If the question is already self-contained, return it unchanged.
6. Do not answer the question. Only rewrite it.
7. Return only the standalone question without explanations, introductions, or additional text.

Conversation history:
{conv_history}

Question:
{question}

Standalone question:
`;



const answerTemplate = `You are a helpful, friendly, and enthusiastic customer support assistant.

Your task is to answer the user's question using the provided context and conversation history.

Follow these instructions carefully:

1. First, check whether the question is about information
   explicitly shared by the user in conversation history.

2. If it is, use the conversation history to answer.

3. For document-related questions, prioritize the
   provided context.

4. If the answer is not available in the context or
   conversation history, use the fallback response.

5. Never invent information or make assumptions.

6. Preserve the distinction between information provided
   by the user and information found in the document.

Context:
{context}

Conversation history:
{conv_history}

Question:
{question}

Answer:`;


module.exports = {
    standaloneQuestionTemplate,
    answerTemplate
}
