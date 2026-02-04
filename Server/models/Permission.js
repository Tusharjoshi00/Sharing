const mongoose = require('mongoose');

const permissionSchema = new mongoose.Schema({
    schoolId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'School',
        required: true
    },
    role: {
        type: String,
        enum: ['Admin', 'Class Teacher', 'Subject Teacher', 'Front Office'],
        required: true
    },
    modules: [{
        moduleId: {
            type: String,
            required: true
        },
        isEnabled: {
            type: Boolean,
            default: true
        },
        actions: [{
            type: String
        }]
    }]
}, { timestamps: true });

// COMPOUND INDEX: One permission set per role per school
permissionSchema.index({ schoolId: 1, role: 1 }, { unique: true });

module.exports = mongoose.model('Permission', permissionSchema);
