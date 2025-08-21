const mongoose = require('mongoose');
const slugify = require('slugify');

const blogPostSchema = new mongoose.Schema({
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
    excerpt: {
        type: String,
        maxlength: [500, 'Excerpt cannot exceed 500 characters']
    },
    content: {
        type: String,
        required: [true, 'Content is required']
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
    featured: {
        type: Boolean,
        default: false
    },
    featuredImage: {
        filename: String,
        originalName: String,
        path: String,
        alt: String
    },
    categories: [String],
    tags: [String],
    language: {
        type: String,
        enum: ['en', 'fr', 'es', 'pt'],
        default: 'en'
    },
    seo: {
        metaTitle: {
            type: String,
            maxlength: [60, 'Meta title cannot exceed 60 characters']
        },
        metaDescription: {
            type: String,
            maxlength: [160, 'Meta description cannot exceed 160 characters']
        },
        keywords: [String]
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
        shares: {
            type: Number,
            default: 0
        },
        comments: [{
            user: {
                type: mongoose.Schema.Types.ObjectId,
                ref: 'User',
                required: true
            },
            content: {
                type: String,
                required: true,
                maxlength: [2000, 'Comment cannot exceed 2000 characters']
            },
            approved: {
                type: Boolean,
                default: false
            },
            createdAt: {
                type: Date,
                default: Date.now
            },
            replies: [{
                user: {
                    type: mongoose.Schema.Types.ObjectId,
                    ref: 'User',
                    required: true
                },
                content: {
                    type: String,
                    required: true,
                    maxlength: [1000, 'Reply cannot exceed 1000 characters']
                },
                createdAt: {
                    type: Date,
                    default: Date.now
                }
            }]
        }]
    },
    publishedAt: Date,
    scheduledFor: Date
}, {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
});

// Index pour les performances et recherche
blogPostSchema.index({ title: 'text', content: 'text', tags: 'text' });
blogPostSchema.index({ status: 1, publishedAt: -1 });
blogPostSchema.index({ featured: 1, publishedAt: -1 });
blogPostSchema.index({ author: 1, status: 1 });
blogPostSchema.index({ language: 1, status: 1 });
blogPostSchema.index({ slug: 1 });

// Virtuals
blogPostSchema.virtual('likesCount').get(function() {
    return this.engagement.likes ? this.engagement.likes.length : 0;
});

blogPostSchema.virtual('commentsCount').get(function() {
    return this.engagement.comments ? 
           this.engagement.comments.filter(comment => comment.approved).length : 0;
});

blogPostSchema.virtual('readingTime').get(function() {
    const wordsPerMinute = 200;
    const wordCount = this.content.split(/\s+/).length;
    return Math.ceil(wordCount / wordsPerMinute);
});

// Middleware pour générer le slug et gérer la publication
blogPostSchema.pre('save', function(next) {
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
blogPostSchema.methods.incrementViews = function() {
    this.engagement.views += 1;
    return this.save();
};

blogPostSchema.methods.addLike = function(userId) {
    const alreadyLiked = this.engagement.likes.some(
        like => like.user.toString() === userId.toString()
    );

    if (!alreadyLiked) {
        this.engagement.likes.push({ user: userId });
        return this.save();
    }

    return Promise.resolve(this);
};

blogPostSchema.methods.removeLike = function(userId) {
    this.engagement.likes = this.engagement.likes.filter(
        like => like.user.toString() !== userId.toString()
    );
    return this.save();
};

blogPostSchema.methods.addComment = function(userId, content) {
    this.engagement.comments.push({
        user: userId,
        content,
        approved: false // Nécessite approbation par défaut
    });
    return this.save();
};

blogPostSchema.methods.approveComment = function(commentId) {
    const comment = this.engagement.comments.id(commentId);
    if (comment) {
        comment.approved = true;
        return this.save();
    }
    return Promise.resolve(this);
};

module.exports = mongoose.model('BlogPost', blogPostSchema);
