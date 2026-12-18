const dns = require('dns');

dns.setServers(['8.8.8.8', '1.1.1.1']);

const mongoose = require('mongoose');

const connectDB = () => {
    mongoose.connect(process.env.MONGO_URI)
    .then(() => {
        console.log("Connected to Database")
    })
    .catch((err) => {
        console.log(err)
    })
}

module.exports = connectDB;
