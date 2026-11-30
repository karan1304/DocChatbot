const { readPdfFile, readTextFile, readWordFile, readImageFile, uploadFileContentToAtlasVectorStore } = require("./upload.helper");

const handleFileUpload = async (req, res)=>{
  try {

    const file = req.file;

    if (!file) {
        return res.status(400).json({
          success: false,
          message: "No file uploaded",
        });
      }

      let content = '';

      if(file.mimetype == 'application/pdf')
        content = await readPdfFile(file);

      if(file.mimetype == 'text/plain')
        content = await readTextFile(req.file);

      if(file.mimetype == 'application/vnd.openxmlformats-officedocument.wordprocessingml.document')
        content = await readWordFile(req.file);

      if(file.mimetype == 'image/jpeg' || file.mimetype == 'image/png')
        content = await readImageFile(req.file);

      const isUploaded = await uploadFileContentToAtlasVectorStore(content);

      if(!isUploaded)
      {
        return res.status(500).json({
          success: false,
          message: "Failed to upload file content to vector store",
        });
      }

      return res.status(200).json({
        success: true,
        message: "File uploaded and processed successfully",
      })  ;
  } catch (error ) {
    console.error("File upload failed:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to process uploaded file",
    });
  }
}

module.exports = {
    handleFileUpload
}
