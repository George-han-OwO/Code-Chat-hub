const sqlite3 = require('sqlite3').verbose();
const path = require('path');

// 数据库文件路径
const dbPath = path.join(__dirname, 'chatbox.db');

// 创建数据库连接
const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('Error opening database:', err.message);
    } else {
        console.log('Connected to SQLite database.');
        initializeDatabase();
    }
});

// 初始化数据库表
function initializeDatabase() {
    // 用户表
    db.run(`CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT UNIQUE NOT NULL,
        email TEXT UNIQUE NOT NULL,
        password_hash TEXT NOT NULL,
        avatar_url TEXT DEFAULT 'images/shiroko-ai.png',
        balance DECIMAL(10,2) DEFAULT 0.00,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    // 想法表
    db.run(`CREATE TABLE IF NOT EXISTS ideas (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        title TEXT NOT NULL,
        content TEXT NOT NULL,
        price DECIMAL(10,2) NOT NULL,
        category TEXT NOT NULL,
        tags TEXT,
        likes_count INTEGER DEFAULT 0,
        comments_count INTEGER DEFAULT 0,
        is_published BOOLEAN DEFAULT 1,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users (id)
    )`);

    // 评论表
    db.run(`CREATE TABLE IF NOT EXISTS comments (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        idea_id INTEGER NOT NULL,
        user_id INTEGER NOT NULL,
        content TEXT NOT NULL,
        parent_id INTEGER DEFAULT NULL,
        likes_count INTEGER DEFAULT 0,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (idea_id) REFERENCES ideas (id),
        FOREIGN KEY (user_id) REFERENCES users (id),
        FOREIGN KEY (parent_id) REFERENCES comments (id)
    )`);

    // 点赞表
    db.run(`CREATE TABLE IF NOT EXISTS likes (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        idea_id INTEGER NOT NULL,
        user_id INTEGER NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(idea_id, user_id),
        FOREIGN KEY (idea_id) REFERENCES ideas (id),
        FOREIGN KEY (user_id) REFERENCES users (id)
    )`);

    // 交易记录表
    db.run(`CREATE TABLE IF NOT EXISTS transactions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        type TEXT NOT NULL, -- 'recharge', 'purchase', 'withdraw'
        amount DECIMAL(10,2) NOT NULL,
        description TEXT,
        status TEXT DEFAULT 'completed', -- 'pending', 'completed', 'failed'
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users (id)
    )`);

    // 购买记录表
    db.run(`CREATE TABLE IF NOT EXISTS purchases (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        buyer_id INTEGER NOT NULL,
        idea_id INTEGER NOT NULL,
        amount DECIMAL(10,2) NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (buyer_id) REFERENCES users (id),
        FOREIGN KEY (idea_id) REFERENCES ideas (id)
    )`);

    console.log('Database tables initialized successfully.');
}

// 数据库操作函数
const dbOperations = {
    // 用户相关操作
    createUser: (userData) => {
        return new Promise((resolve, reject) => {
            const { username, email, password_hash } = userData;
            db.run(
                'INSERT INTO users (username, email, password_hash) VALUES (?, ?, ?)',
                [username, email, password_hash],
                function(err) {
                    if (err) reject(err);
                    else resolve({ id: this.lastID, username, email });
                }
            );
        });
    },

    getUserByEmail: (email) => {
        return new Promise((resolve, reject) => {
            db.get('SELECT * FROM users WHERE email = ?', [email], (err, row) => {
                if (err) reject(err);
                else resolve(row);
            });
        });
    },

    getUserById: (id) => {
        return new Promise((resolve, reject) => {
            db.get('SELECT * FROM users WHERE id = ?', [id], (err, row) => {
                if (err) reject(err);
                else resolve(row);
            });
        });
    },

    updateUserBalance: (userId, amount) => {
        return new Promise((resolve, reject) => {
            db.run(
                'UPDATE users SET balance = balance + ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
                [amount, userId],
                function(err) {
                    if (err) reject(err);
                    else resolve({ changes: this.changes });
                }
            );
        });
    },

    // 想法相关操作
    createIdea: (ideaData) => {
        return new Promise((resolve, reject) => {
            const { user_id, title, content, price, category, tags } = ideaData;
            db.run(
                'INSERT INTO ideas (user_id, title, content, price, category, tags) VALUES (?, ?, ?, ?, ?, ?)',
                [user_id, title, content, price, category, tags],
                function(err) {
                    if (err) reject(err);
                    else resolve({ id: this.lastID });
                }
            );
        });
    },

    getIdeas: (filters = {}) => {
        return new Promise((resolve, reject) => {
            let query = `
                SELECT ideas.*, users.username, users.avatar_url 
                FROM ideas 
                JOIN users ON ideas.user_id = users.id 
                WHERE ideas.is_published = 1
            `;
            let params = [];

            if (filters.category) {
                query += ' AND ideas.category = ?';
                params.push(filters.category);
            }

            if (filters.priceRange) {
                query += ' AND ideas.price BETWEEN ? AND ?';
                params.push(filters.priceRange.min, filters.priceRange.max);
            }

            query += ' ORDER BY ideas.created_at DESC';

            db.all(query, params, (err, rows) => {
                if (err) reject(err);
                else resolve(rows);
            });
        });
    },

    getIdeaById: (id) => {
        return new Promise((resolve, reject) => {
            db.get(
                `SELECT ideas.*, users.username, users.avatar_url 
                 FROM ideas 
                 JOIN users ON ideas.user_id = users.id 
                 WHERE ideas.id = ?`,
                [id],
                (err, row) => {
                    if (err) reject(err);
                    else resolve(row);
                }
            );
        });
    },

    // 评论相关操作
    createComment: (commentData) => {
        return new Promise((resolve, reject) => {
            const { idea_id, user_id, content, parent_id } = commentData;
            db.run(
                'INSERT INTO comments (idea_id, user_id, content, parent_id) VALUES (?, ?, ?, ?)',
                [idea_id, user_id, content, parent_id],
                function(err) {
                    if (err) reject(err);
                    else {
                        // 更新想法的评论计数
                        db.run(
                            'UPDATE ideas SET comments_count = comments_count + 1 WHERE id = ?',
                            [idea_id]
                        );
                        resolve({ id: this.lastID });
                    }
                }
            );
        });
    },

    getCommentsByIdeaId: (ideaId) => {
        return new Promise((resolve, reject) => {
            db.all(
                `SELECT comments.*, users.username, users.avatar_url 
                 FROM comments 
                 JOIN users ON comments.user_id = users.id 
                 WHERE comments.idea_id = ? 
                 ORDER BY comments.created_at ASC`,
                [ideaId],
                (err, rows) => {
                    if (err) reject(err);
                    else resolve(rows);
                }
            );
        });
    },

    // 点赞相关操作
    toggleLike: (ideaId, userId) => {
        return new Promise((resolve, reject) => {
            // 检查是否已经点赞
            db.get(
                'SELECT id FROM likes WHERE idea_id = ? AND user_id = ?',
                [ideaId, userId],
                (err, row) => {
                    if (err) {
                        reject(err);
                        return;
                    }

                    if (row) {
                        // 取消点赞
                        db.run(
                            'DELETE FROM likes WHERE idea_id = ? AND user_id = ?',
                            [ideaId, userId],
                            function(err) {
                                if (err) reject(err);
                                else {
                                    db.run(
                                        'UPDATE ideas SET likes_count = likes_count - 1 WHERE id = ?',
                                        [ideaId]
                                    );
                                    resolve({ liked: false });
                                }
                            }
                        );
                    } else {
                        // 添加点赞
                        db.run(
                            'INSERT INTO likes (idea_id, user_id) VALUES (?, ?)',
                            [ideaId, userId],
                            function(err) {
                                if (err) reject(err);
                                else {
                                    db.run(
                                        'UPDATE ideas SET likes_count = likes_count + 1 WHERE id = ?',
                                        [ideaId]
                                    );
                                    resolve({ liked: true });
                                }
                            }
                        );
                    }
                }
            );
        });
    },

    // 交易相关操作
    createTransaction: (transactionData) => {
        return new Promise((resolve, reject) => {
            const { user_id, type, amount, description } = transactionData;
            db.run(
                'INSERT INTO transactions (user_id, type, amount, description) VALUES (?, ?, ?, ?)',
                [user_id, type, amount, description],
                function(err) {
                    if (err) reject(err);
                    else resolve({ id: this.lastID });
                }
            );
        });
    },

    getTransactionsByUserId: (userId) => {
        return new Promise((resolve, reject) => {
            db.all(
                'SELECT * FROM transactions WHERE user_id = ? ORDER BY created_at DESC',
                [userId],
                (err, rows) => {
                    if (err) reject(err);
                    else resolve(rows);
                }
            );
        });
    }
};

module.exports = { db, dbOperations };