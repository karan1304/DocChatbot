const { conversation } = require("./chat.helper");

const convHistory = [];

const handleUserQueries = async (req, res) =>
{
    const { question } = req.body;
    const result = await conversation(question, convHistory);
    convHistory.push(question);
    convHistory.push(result);
    return res.status(200).json({
        success: true,
        message: result,
    });
}

module.exports = {
    handleUserQueries,
    convHistory
}   
