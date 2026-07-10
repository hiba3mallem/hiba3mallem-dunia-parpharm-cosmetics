const mongoose =require('mongoose');
const bcrypt = require('bcryptjs');


const userSchema = new mongoose.Schema({
    name :{
        type: String,
        required:[true, 'please provide name'],
        trim: true
    },
    email:{
        type: String,
        required: [true, 'please perovide email'],
        unique: true,
        lowercase: true,
        match: [/^\S+@\S+\.\S+$/, 'Please provide valid email']
    },
    password: {
        type: String,
        required: [true, 'please provide password'],
        minlength: 6,
        select: false
    }, 
    firstName: {
    type: String,
    required: [true, 'First name is required'],
    trim: true,
    maxlength: [50, 'First name cannot exceed 50 characters']
    },
    lastName: {
    type: String,
    required: [true, 'Last name is required'],
    trim: true,
    maxlength: [50, 'Last name cannot exceed 50 characters']
    },
    phone: {
    type: String,
    trim: true,
    match: [/^\+?[\d\s-]{10,15}$/, 'Invalid phone number format']
    },
   preferredLanguage: {
    type: String,
    enum: ['fr', 'en'],
    default: 'fr'
    },
    role: {
        type: String,
        enum: ['client', 'admin'],
        default: 'client'
    },
    isBanned:{
        type: Boolean,
        default: false
    },
    profilePicture:{
        type: String,
        default: null
    },
    createdAt:{
        type: Date,
        default: Date.now
    }

});

//hash password
userSchema.pre('save',async function () {
    if (!this.isModified('password'))return;
    this.password = await bcrypt.hash(this.password, 12);
});

//to check password (compare) when login in

userSchema.methods.comparePassword = async function(candidatePassword){
    return await bcrypt.compare(candidatePassword, this.password);
};


module.exports = mongoose.model('User', userSchema);