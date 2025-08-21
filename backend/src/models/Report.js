const mongoose = require('mongoose');
const slugify = require('slugify');

const reportSchema = new mongoose.Schema({
    title: {
        type: String,
        required: [true, 'Title is required'],
        trim: true,
        maxlength: [200, 'Title cannot exceed 200 characters']
    },
    slug: {
        type: String,
        unique: true,
        index: true
    },
    description: {
        type: String,
        required: [true, 'Description is required'],
        maxlength: [5000, 'Description cannot exceed 5000 characters']
    },
    category: {
        type: String,
        required: [true, 'Category is required'],
        enum: [
            'phishing',
            'malware',
            'scam',
            'impersonation',
            'fraud',
            'cyberbullying',
            'data_breach',
            'ransomware',
            'social_engineering',
            'cryptocurrency',
            'other'
        ]
    },
    severity: {
        type: String,
        enum: ['low', 'medium', 'high', 'critical'],
        default: 'medium'
    },
    status: {
        type: String,
        enum: ['pending', 'approved', 'rejected', 'investigating'],
        default: 'pending'
    },
    submittedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        default: null // null pour les soumissions anonymes
    },
    isAnonymous: {
        type: Boolean,
        default: false
    },
    evidence: {
        images: [{
            filename: String,
            originalName: String,
            path: String,
            size: Number,
            mimetype: String,
            uploadedAt: {
                type: Date,
                default: Date.now
            }
        }],
        videos: [{
            filename: String,
            originalName: String,
            path: String,
            size: Number,
            mimetype: String,
            uploadedAt: {
                type: Date,
                default: Date.now
            }
        }],
        documents: [{
            filename: String,
            originalName: String,
            path: String,
            size: Number,
            mimetype: String,
            uploadedAt: {
                type: Date,
                default: Date.now
            }
        }]
    },
    metadata: {
        location: {
            country: String,
            region: String,
            city: String
        },
        urls: [String],
        domains: [String],
        ipAddresses: [String],
        phoneNumbers: [String],
        emails: [String],
        socialMedia: [{
            platform: String,
            username: String,
            url: String
        }],
        additionalInfo: mongoose.Schema.Types.Mixed
    },
    moderation: {
        moderatedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User'
        },
        moderatedAt: Date,
        moderationNotes: String,
        rejectionReason: String
    },
    engagement: {
        views: {
            type: Number,
            default: 0
        },
        likes: [{
            user: {
                type: mongoose.Schema.Types.ObjectId,
                ref: 'User'
            },
            createdAt: {
                type: Date,
                default: Date.now
            }
        }],
        comments: [{
            user: {
                type: mongoose.Schema.Types.ObjectId,
                ref: 'User',
                required: true
            },
            content: {
                type: String,
                required: true,
                maxlength: [1000, 'Comment cannot exceed 1000 characters']
            },
            isAnonymous: {
                type: Boolean,
                default: false
            },
            createdAt: {
                type: Date,
                default: Date.now
            }
        }]
    },
    featured: {
        type: Boolean,
        default: false
    },
    tags: [String]
}, {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
});

// Index pour les performances et recherche
reportSchema.index({ title: 'text', description: 'text', tags: 'text' });
reportSchema.index({ category: 1, status: 1 });
reportSchema.index({ status: 1, createdAt: -1 });
reportSchema.index({ featured: 1, createdAt: -1 });
reportSchema.index({ slug: 1 });

// Virtuals
reportSchema.virtual('likesCount').get(function() {
    return this.engagement.likes ? this.engagement.likes.length : 0;
});

reportSchema.virtual('commentsCount').get(function() {
    return this.engagement.comments ? this.engagement.comments.length : 0;
});

reportSchema.virtual('totalEvidenceFiles').get(function() {
    return (this.evidence.images?.length || 0) + 
           (this.evidence.videos?.length || 0) + 
           (this.evidence.documents?.length || 0);
});

// Middleware pour générer le slug
reportSchema.pre('save', function(next) {
    if (this.isModified('title')) {
        this.slug = slugify(this.title, { 
            lower: true, 
            strict: true,
            remove: /[*+~.()'"!:@]/g
        }) + '-' + Date.now();
    }
    next();
});

// Méthodes d'instance
reportSchema.methods.incrementViews = function() {
    this.engagement.views += 1;
    return this.save();
};

reportSchema.methods.addLike = function(userId) {
    const alreadyLiked = this.engagement.likes.some(
        like => like.user.toString() === userId.toString()
    );

    if (!alreadyLiked) {
        this.engagement.likes.push({ user: userId });
        return this.save();
    }

    return Promise.resolve(this);
};

reportSchema.methods.removeLike = function(userId) {
    this.engagement.likes = this.engagement.likes.filter(
        like => like.user.toString() !== userId.toString()
    );
    return this.save();
};

reportSchema.methods.addComment = function(userId, content, isAnonymous = false) {
    this.engagement.comments.push({
        user: userId,
        content,
        isAnonymous
    });
    return this.save();
};

module.exports = mongoose.model('Report', reportSchema);
