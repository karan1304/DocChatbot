const env = require('./src/config/env');
const PORT = process.env.PORT || env.PORT || 3002;
const URI = env.MONGODB_URL;
const { default: mongoose } = require('mongoose');
const logger = require('./src/config/logger');
const app = require('./app');


mongoose.connect(URI).then((client)=>{
    app.listen(PORT, "0.0.0.0", () => {
        logger.info(`Server running on the address http://localhost:${PORT}`)
    })
}).catch((err)=>
{
    logger.error(err, "Error while connecting to Database : ");
    process.exit(1);
})