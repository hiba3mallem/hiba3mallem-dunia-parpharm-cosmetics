const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const { ROLES } = require('../constants');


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

    role: {
        type: String,
        enum: Object.values(ROLES),
        default: ROLES.CLIENT
    },
    isBanned:{
        type: Boolean,
        default: false
    },
    loyaltyPoints: {
      type: Number,
      default: 0,
      min: [0, 'Loyalty points cannot be negative'],
    },
},

{timestamps: true}
);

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