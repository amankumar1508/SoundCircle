require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./modules/user');

async function run() {
    await mongoose.connect(process.env.MONGO_URI);
    const count = await User.countDocuments();
    console.log(`User count: ${count}`);
    const users = await User.find({});
    console.log(users);
    process.exit(0);
}
run();
