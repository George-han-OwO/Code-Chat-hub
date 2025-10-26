const { db, dbOperations } = require('./db.js');
const bcrypt = require('bcrypt');

// 初始化示例数据
async function initializeSampleData() {
    console.log('开始初始化示例数据...');

    try {
        // 创建示例用户
        const passwordHash = await bcrypt.hash('password123', 10);
        
        const users = [
            {
                username: 'alice',
                email: 'alice@example.com',
                password_hash: passwordHash,
                balance: 100.00
            },
            {
                username: 'bob',
                email: 'bob@example.com',
                password_hash: passwordHash,
                balance: 50.00
            },
            {
                username: 'charlie',
                email: 'charlie@example.com',
                password_hash: passwordHash,
                balance: 200.00
            }
        ];

        const userIds = [];
        for (const user of users) {
            const result = await dbOperations.createUser(user);
            userIds.push(result.id);
            console.log(`创建用户: ${user.username}`);
        }

        // 创建示例想法
        const ideas = [
            {
                user_id: userIds[0],
                title: 'AI辅助学习系统',
                content: '一个基于深度学习的个性化学习推荐系统，能够根据学生的学习习惯和进度推荐最适合的学习内容。',
                price: 29.99,
                category: '教育',
                tags: 'AI,教育,学习'
            },
            {
                user_id: userIds[1],
                title: '智能家居控制系统',
                content: '通过手机APP控制家中所有智能设备，支持语音助手和自动化场景设置。',
                price: 49.99,
                category: '科技',
                tags: '智能家居,物联网,自动化'
            },
            {
                user_id: userIds[2],
                title: '健康饮食计划应用',
                content: '根据用户的身体数据和饮食偏好，生成个性化的健康饮食计划和购物清单。',
                price: 19.99,
                category: '健康',
                tags: '健康,饮食,营养'
            },
            {
                user_id: userIds[0],
                title: '在线协作白板工具',
                content: '支持多人实时协作的在线白板，适用于远程会议、头脑风暴和项目管理。',
                price: 39.99,
                category: '工具',
                tags: '协作,白板,远程工作'
            },
            {
                user_id: userIds[1],
                title: '个人财务管理应用',
                content: '帮助用户跟踪支出、制定预算、分析消费习惯的智能财务管理工具。',
                price: 24.99,
                category: '金融',
                tags: '财务,预算,理财'
            }
        ];

        const ideaIds = [];
        for (const idea of ideas) {
            const result = await dbOperations.createIdea(idea);
            ideaIds.push(result.id);
            console.log(`创建想法: ${idea.title}`);
        }

        // 创建示例评论
        const comments = [
            {
                idea_id: ideaIds[0],
                user_id: userIds[1],
                content: '这个想法很棒！我很期待看到实际的产品。'
            },
            {
                idea_id: ideaIds[0],
                user_id: userIds[2],
                content: '有没有考虑过移动端的适配？'
            },
            {
                idea_id: ideaIds[1],
                user_id: userIds[0],
                content: '支持哪些智能家居品牌？'
            },
            {
                idea_id: ideaIds[2],
                user_id: userIds[1],
                content: '这个应用对健身人群很有帮助！'
            }
        ];

        for (const comment of comments) {
            await dbOperations.createComment(comment);
            console.log(`创建评论: ${comment.content.substring(0, 30)}...`);
        }

        // 创建示例交易记录
        const transactions = [
            {
                user_id: userIds[0],
                type: 'recharge',
                amount: 100.00,
                description: '账户充值'
            },
            {
                user_id: userIds[1],
                type: 'recharge',
                amount: 50.00,
                description: '账户充值'
            },
            {
                user_id: userIds[2],
                type: 'recharge',
                amount: 200.00,
                description: '账户充值'
            }
        ];

        for (const transaction of transactions) {
            await dbOperations.createTransaction(transaction);
            console.log(`创建交易记录: ${transaction.type} ${transaction.amount}`);
        }

        console.log('示例数据初始化完成！');
        console.log('数据库已准备就绪，可以开始使用。');

    } catch (error) {
        console.error('初始化示例数据时出错:', error);
    }
}

// 运行初始化
initializeSampleData().then(() => {
    // 关闭数据库连接
    db.close((err) => {
        if (err) {
            console.error('Error closing database:', err.message);
        } else {
            console.log('Database connection closed.');
        }
    });
});