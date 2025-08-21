const mongoose = require('mongoose');
const slugify = require('slugify');

const projectSchema = new mongoose.Schema({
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
        maxlength: [2000, 'Description cannot exceed 2000 characters']
    },
    author: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    status: {
        type: String,
        enum: ['draft', 'published', 'archived'],
        default: 'draft'
    },
    visibility: {
        type: String,
        enum: ['public', 'private'],
        default: 'public'
    },
    featured: {
        type: Boolean,
        default: false
    },
    category: {
        type: String,
        required: [true, 'Category is required'],
        enum: [
            'malware-analysis',
            'digital-forensics',
            'osint-tools',
            'vulnerability-research',
            'threat-intelligence',
            'security-automation',
            'incident-response',
            'penetration-testing',
            'educational',
            'other'
        ]
    },
    tags: [String],
    technologies: [String], // e.g., ['Python', 'JavaScript', 'Docker']

    media: {
        screenshots: [{
            filename: String,
            originalName: String,
            path: String,
            caption: String,
            uploadedAt: {
                type: Date,
                default: Date.now
            }
        }],
        videos: [{
            filename: String,
            originalName: String,
            path: String,
            caption: String,
            uploadedAt: {
                type: Date,
                default: Date.now
            }
        }],
        documents: [{
            filename: String,
            originalName: String,
            path: String,
            description: String,
            uploadedAt: {
                type: Date,
                default: Date.now
            }
        }]
    },

    files: [{
        filename: String,
        originalName: String,
        path: String,
        size: Number,
        mimetype: String,
        description: String,
        downloadCount: {
            type: Number,
            default: 0
        },
        uploadedAt: {
            type: Date,
            default: Date.now
        }
    }],

    links: {
        github: String,
        gitlab: String,
        website: String,
        demo: String,
        documentation: String,
        other: [{
            title: String,
            url: String,
            description: String
        }]
    },

    version: {
        current: {
            type: String,
            default: '1.0.0'
        },
        changelog: [{
            version: String,
            date: {
                type: Date,
                default: Date.now
            },
            changes: [String],
            author: {
                type: mongoose.Schema.Types.ObjectId,
                ref: 'User'
            }
        }]
    },

    engagement: {
        views: {
            type: Number,
            default: 0
        },
        downloads: {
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
                maxlength: [1500, 'Comment cannot exceed 1500 characters']
            },
            approved: {
                type: Boolean,
                default: true // Les commentaires sur les projets sont approuvés par défaut
            },
            createdAt: {
                type: Date,
                default: Date.now
            }
        }]
    },

    requirements: {
        system: [String], // e.g., ['Windows 10+', 'Linux Ubuntu 18.04+']
        software: [String], // e.g., ['Python 3.8+', 'Node.js 16+']
        hardware: [String] // e.g., ['8GB RAM', '1GB Storage']
    },

    license: {
        type: String,
        enum: ['MIT', 'GPL-3.0', 'Apache-2.0', 'BSD-3-Clause', 'Custom', 'Proprietary'],
        default: 'MIT'
    },

    publishedAt: Date
}, {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
});

// Index pour les performances et recherche
projectSchema.index({ title: 'text', description: 'text', tags: 'text' });
projectSchema.index({ status: 1, publishedAt: -1 });
projectSchema.index({ featured: 1, publishedAt: -1 });
projectSchema.index({ author: 1, status: 1 });
projectSchema.index({ category: 1, status: 1 });
projectSchema.index({ slug: 1 });

// Virtuals
projectSchema.virtual('likesCount').get(function() {
    return this.engagement.likes ? this.engagement.likes.length : 0;
});

projectSchema.virtual('commentsCount').get(function() {
    return this.engagement.comments ? 
           this.engagement.comments.filter(comment => comment.approved).length : 0;
});

projectSchema.virtual('totalFiles').get(function() {
    return this.files ? this.files.length : 0;
});

projectSchema.virtual('totalDownloads').get(function() {
    return this.files ? 
           this.files.reduce((total, file) => total + file.downloadCount, 0) : 0;
});

// Middleware pour générer le slug et gérer la publication
projectSchema.pre('save', function(next) {
    if (this.isModified('title')) {
        this.slug = slugify(this.title, { 
            lower: true, 
            strict: true,
            remove: /[*+~.()'"!:@]/g
        }) + '-' + Date.now();
    }

    if (this.isModified('status') && this.status === 'published' && !this.publishedAt) {
        this.publishedAt = new Date();
    }

    next();
});

// Méthodes d'instance
projectSchema.methods.incrementViews = function() {
    this.engagement.views += 1;
    return this.save();
};

projectSchema.methods.incrementDownloads = function(fileId) {
    if (fileId) {
        const file = this.files.id(fileId);
        if (file) {
            file.downloadCount += 1;
        }
    }
    this.engagement.downloads += 1;
    return this.save();
};

projectSchema.methods.addLike = function(userId) {
    const alreadyLiked = this.engagement.likes.some(
        like => like.user.toString() === userId.toString()
    );

    if (!alreadyLiked) {
        this.engagement.likes.push({ user: userId });
        return this.save();
    }

    return Promise.resolve(this);
};

projectSchema.methods.removeLike = function(userId) {
    this.engagement.likes = this.engagement.likes.filter(
        like => like.user.toString() !== userId.toString()
    );
    return this.save();
};

projectSchema.methods.addComment = function(userId, content) {
    this.engagement.comments.push({
        user: userId,
        content,
        approved: true
    });
    return this.save();
};

projectSchema.methods.addVersionUpdate = function(version, changes, userId) {
    this.version.changelog.unshift({
        version,
        changes,
        author: userId,
        date: new Date()
    });
    this.version.current = version;
    return this.save();
};

module.exports = mongoose.model('Project', projectSchema);
