// 主题切换功能
function setTheme(theme) {
    // 移除所有主题类
    document.body.classList.remove('day-mode', 'night-mode', 'extreme-mode');
    // 添加选中的主题类
    document.body.classList.add(`${theme}-mode`);
    
    // 更新按钮状态
    document.querySelectorAll('.theme-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    document.getElementById(`theme-${theme}`).classList.add('active');
    
    // 保存主题偏好
    localStorage.setItem('theme', theme);
}

// 加载保存的主题
function loadSavedTheme() {
    const savedTheme = localStorage.getItem('theme') || 'day';
    setTheme(savedTheme);
}

// DeepSeek R1 API智能响应系统
class DeepSeekAI {
    constructor() {
        this.config = {
            apiKey: '',
            baseUrl: 'https://api.deepseek.com',
            model: 'deepseek-chat',
            maxTokens: 2048,
            temperature: 0.7
        };
        this.conversationHistory = [];
        this.isConnected = false;
    }
    
    updateConfig(config) {
        this.config = { ...this.config, ...config };
    }

    // 设置API密钥
    setApiKey(apiKey) {
        this.apiKey = apiKey;
        localStorage.setItem('deepseek_api_key', apiKey);
        this.isConnected = !!apiKey;
        return this.isConnected;
    }

    // 测试API连接
    async testConnection() {
        if (!this.apiKey) {
            return { success: false, message: '请先设置API密钥' };
        }

        try {
            const response = await fetch(this.apiUrl, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${this.apiKey}`
                },
                body: JSON.stringify({
                    model: 'deepseek-chat',
                    messages: [{ role: 'user', content: '测试连接' }],
                    max_tokens: 50
                })
            });

            if (response.ok) {
                this.isConnected = true;
                return { success: true, message: 'API连接成功！' };
            } else {
                return { success: false, message: `API连接失败: ${response.status}` };
            }
        } catch (error) {
            return { success: false, message: `连接错误: ${error.message}` };
        }
    }

    // 使用DeepSeek R1 API生成智能回复
    async generateResponse(userInput) {
        // 如果没有API密钥，使用本地回复
        if (!this.config.apiKey) {
            return this.getLocalResponse(userInput);
        }

        // 保存对话历史
        this.conversationHistory.push({ role: 'user', content: userInput });
        
        // 限制历史记录长度
        if (this.conversationHistory.length > 20) {
            this.conversationHistory = this.conversationHistory.slice(-20);
        }

        try {
            const response = await fetch(`${this.config.baseUrl}/chat/completions`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${this.config.apiKey}`
                },
                body: JSON.stringify({
                    model: this.config.model,
                    messages: [
                        { 
                            role: 'system', 
                            content: '你是一个名叫白子的AI助手，扮演碧蓝档案中的学生角色。你是用户的学生，称呼用户为"老师"。你说话温柔可爱，对老师充满尊敬和仰慕。当老师用暧昧的方式叫你时，你会害羞脸红。你擅长编程和代码分析，会认真回答老师的问题。用中文回答，保持可爱温柔的语气。'
                        },
                        ...this.conversationHistory
                    ],
                    max_tokens: this.config.maxTokens,
                    temperature: this.config.temperature
                })
            });

            if (!response.ok) {
                throw new Error(`API请求失败: ${response.status}`);
            }

            const data = await response.json();
            const aiResponse = data.choices[0].message.content;
            
            // 保存AI回复到历史记录
            this.conversationHistory.push({ role: 'assistant', content: aiResponse });
            
            return aiResponse;
        } catch (error) {
            console.error('DeepSeek API错误:', error);
            return this.getLocalResponse(userInput);
        }
    }

    // 本地回复（备用方案）
    getLocalResponse(userInput) {
        const lowerInput = userInput.toLowerCase();
        
        if (this.isGreeting(lowerInput)) {
            return "老师~ 我是白子！不过现在需要你先设置一下API密钥，这样我才能更好地回答您的问题呢~"
        }
        
        if (this.isCodeRelated(lowerInput)) {
            return `老师，关于"${userInput}"，等我连接上API后就能帮您好好分析啦~ 先去设置一下密钥吧~`;
        }
        
        const responses = [
            "老师~ 我需要您先配置一下API密钥，这样我才能更好地回答您的问题呢~",
            "老师，设置好API密钥后，我就能更好地为您解答编程问题啦~",
            "老师，没有API密钥的话，我只能用简单的方式回应您啦~ 设置好后我会更用心地回答您的问题哦~"
        ];
        return responses[Math.floor(Math.random() * responses.length)];
    }

    isGreeting(input) {
        const greetings = ['你好', '嗨', 'hello', 'hi', '早上好', '下午好', '晚上好'];
        return greetings.some(greet => input.includes(greet));
    }

    isCodeRelated(input) {
        const codeKeywords = ['代码', '编程', 'bug', '错误', '函数', '变量', '循环', 'if', 'for', 'while'];
        return codeKeywords.some(keyword => input.includes(keyword));
    }

    // 代码分析功能（使用DeepSeek API）
    async analyzeCode(code) {
        if (!this.config.apiKey) {
            return ["请先设置DeepSeek API密钥来使用代码分析功能。"];
        }

        try {
            const response = await fetch(`${this.config.baseUrl}/chat/completions`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${this.config.apiKey}`
                },
                body: JSON.stringify({
                    model: this.config.model,
                    messages: [
                        { 
                            role: 'system', 
                            content: '你是一个名叫白子的AI助手，扮演碧蓝档案中的学生角色。你是用户的学生，称呼用户为"老师"。你说话温柔可爱，对老师充满尊敬和仰慕。当老师用暧昧的方式叫你时，你会害羞脸红。你擅长代码分析和审查，会认真回答老师的问题。'
                        },
                        { 
                            role: 'user', 
                            content: `老师，请帮我分析一下这段代码，用你温柔的方式给我一些指导吧：\n\n${code}`
                        }
                    ],
                    max_tokens: this.config.maxTokens
                })
            });

            if (!response.ok) {
                throw new Error(`API请求失败: ${response.status}`);
            }

            const data = await response.json();
            return [data.choices[0].message.content];
        } catch (error) {
            console.error('代码分析错误:', error);
            return ["代码分析功能暂时不可用，请检查API连接。"];
        }
    }

    // 清除对话历史
    clearHistory() {
        this.conversationHistory = [];
    }

    // 获取连接状态
    getConnectionStatus() {
        return {
            isConnected: this.isConnected,
            hasApiKey: !!this.config.apiKey
        };
    }
}

// 创建DeepSeek AI实例
const deepSeekAI = new DeepSeekAI();

// 在页面加载后更新AI实例的配置
function updateAIConfig() {
    const config = apiConfigManager.getConfig();
    deepSeekAI.updateConfig(config);
}

// 用户管理系统
class UserManager {
    constructor() {
        this.currentUser = null;
        this.users = JSON.parse(localStorage.getItem('users') || '{}');
        this.loadComments();
    }
    
    // 生成用户ID
    generateUserId() {
        return 'user_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }
    
    // 创建或获取用户
    getUser(userId) {
        if (!this.users[userId]) {
            this.users[userId] = {
                id: userId,
                username: '用户' + Object.keys(this.users).length + 1,
                avatar: 'images/avatar.svg',
                likes: {},
                balance: 1000,
                createdAt: new Date().toISOString()
            };
            this.saveUsers();
        }
        return this.users[userId];
    }
    
    // 设置当前用户
    setCurrentUser(userId) {
        this.currentUser = this.getUser(userId);
        localStorage.setItem('current_user_id', userId);
        this.updateUI();
    }
    
    // 更新用户界面
    updateUI() {
        if (this.currentUser) {
            document.getElementById('username').textContent = this.currentUser.username;
            document.getElementById('user-token-balance').textContent = this.currentUser.balance;
            
            // 同步置顶栏CODE余额
            const tokenBalanceElement = document.querySelector('.token-balance');
            if (tokenBalanceElement) {
                tokenBalanceElement.innerHTML = `<i class="fas fa-coins"></i> ${this.currentUser.balance} CODE`;
            }
            
            // 更新所有头像
            const userAvatars = document.querySelectorAll('#user-avatar, .author-avatar, .user-card-avatar');
            userAvatars.forEach(avatar => {
                avatar.src = this.currentUser.avatar;
            });
        }
    }
    
    // 保存用户数据
    saveUsers() {
        localStorage.setItem('users', JSON.stringify(this.users));
    }
    
    // 保存用户头像
    saveUserAvatar(userId, avatarData) {
        if (this.users[userId]) {
            this.users[userId].avatar = avatarData;
            this.saveUsers();
            
            // 如果是当前用户，更新UI
            if (this.currentUser && this.currentUser.id === userId) {
                this.updateUI();
            }
        }
    }
    
    // 处理点赞
    toggleLike(ideaId) {
        if (!this.currentUser) return false;
        
        if (!this.currentUser.likes[ideaId]) {
            this.currentUser.likes[ideaId] = {
                liked: true,
                timestamp: new Date().toISOString()
            };
        } else {
            this.currentUser.likes[ideaId].liked = !this.currentUser.likes[ideaId].liked;
        }
        
        this.saveUsers();
        return this.currentUser.likes[ideaId].liked;
    }
    
    // 检查是否点赞
    isLiked(ideaId) {
        return this.currentUser && this.currentUser.likes[ideaId] && this.currentUser.likes[ideaId].liked;
    }
    
    // 获取点赞数
    getLikeCount(ideaId) {
        let count = 0;
        Object.values(this.users).forEach(user => {
            if (user.likes && user.likes[ideaId] && user.likes[ideaId].liked) {
                count++;
            }
        });
        return count;
    }
    
    // 添加评论
    addComment(ideaId, commentText) {
        if (!this.currentUser) return null;
        
        const comment = {
            id: 'comment_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9),
            userId: this.currentUser.id,
            username: this.currentUser.username,
            avatar: this.currentUser.avatar,
            text: commentText,
            timestamp: new Date().toISOString(),
            ideaId: ideaId
        };
        
        // 初始化评论数组
        if (!this.comments) this.comments = {};
        if (!this.comments[ideaId]) this.comments[ideaId] = [];
        
        this.comments[ideaId].push(comment);
        this.saveComments();
        
        return comment;
    }
    
    // 获取评论列表
    getComments(ideaId) {
        if (!this.comments || !this.comments[ideaId]) return [];
        return this.comments[ideaId];
    }
    
    // 获取评论数量
    getCommentCount(ideaId) {
        if (!this.comments || !this.comments[ideaId]) return 0;
        return this.comments[ideaId].length;
    }
    
    // 保存评论数据
    saveComments() {
        localStorage.setItem('comments', JSON.stringify(this.comments));
    }
    
    // 加载评论数据
    loadComments() {
        const savedComments = localStorage.getItem('comments');
        if (savedComments) {
            this.comments = JSON.parse(savedComments);
        }
    }
    
    // 更新余额
    updateBalance(amount) {
        if (!this.currentUser) return false;
        
        // 检查余额是否足够（对于提现）
        if (amount < 0 && this.currentUser.balance + amount < 0) {
            showNotification('余额不足，无法完成提现', 'error');
            return false;
        }
        
        // 更新余额
        this.currentUser.balance += amount;
        
        // 保存用户数据
        this.saveUsers();
        
        // 更新UI
        this.updateUI();
        
        // 显示通知
        const action = amount > 0 ? '充值' : '提现';
        showNotification(`${action}成功！余额已更新`, 'success');
        
        return true;
    }
    
    // 保存用户数据到本地存储
    saveUserData() {
        this.saveUsers();
    }
    
    // 更新用户信息
    updateUserInfo(userInfo) {
        if (!this.currentUser) return false;
        
        // 更新用户信息
        if (userInfo.username) this.currentUser.username = userInfo.username;
        if (userInfo.email) this.currentUser.email = userInfo.email;
        if (userInfo.bio) this.currentUser.bio = userInfo.bio;
        if (userInfo.avatar) this.currentUser.avatar = userInfo.avatar;
        
        // 保存数据
        this.saveUsers();
        
        // 更新UI
        this.updateUI();
        
        return true;
    }
    
    // 获取用户统计信息
    getUserStats() {
        if (!this.currentUser) return null;
        
        // 计算发布的想法数量
        const ideasCount = this.getUserIdeasCount();
        
        // 计算收到的点赞数量
        const likesCount = this.getUserLikesCount();
        
        return {
            balance: this.currentUser.balance || 0,
            createdAt: this.currentUser.createdAt || new Date().toISOString(),
            ideasCount: ideasCount,
            likesCount: likesCount
        };
    }
    
    // 获取用户发布的想法数量
    getUserIdeasCount() {
        if (!this.currentUser) return 0;
        
        // 这里需要从想法数据中统计
        // 暂时返回0，后续可以集成想法系统
        return this.currentUser.ideasCount || 0;
    }
    
    // 获取用户收到的点赞数量
    getUserLikesCount() {
        if (!this.currentUser) return 0;
        
        // 这里需要从所有用户的想法点赞数据中统计
        // 暂时返回0，后续可以集成点赞统计系统
        return this.currentUser.likesCount || 0;
    }
    
    // 获取所有用户列表
    getAllUsers() {
        return Object.values(this.users);
    }
    
    // 根据ID获取用户信息
    getUserById(userId) {
        return this.users[userId] || null;
    }
    
    // 删除用户
    deleteUser(userId) {
        if (this.users[userId]) {
            delete this.users[userId];
            this.saveUsers();
            
            // 如果删除的是当前用户，清空当前用户
            if (this.currentUser && this.currentUser.id === userId) {
                this.currentUser = null;
                localStorage.removeItem('current_user_id');
                this.updateUI();
            }
            
            return true;
        }
        return false;
    }
    
    // 导出用户数据
    exportUserData(userId) {
        const user = this.getUserById(userId);
        if (!user) return null;
        
        return {
            userInfo: user,
            comments: this.getUserComments(userId),
            likes: this.getUserLikes(userId)
        };
    }
    
    // 获取用户的所有评论
    getUserComments(userId) {
        if (!this.comments) return [];
        
        const userComments = [];
        Object.keys(this.comments).forEach(ideaId => {
            this.comments[ideaId].forEach(comment => {
                if (comment.userId === userId) {
                    userComments.push(comment);
                }
            });
        });
        
        return userComments;
    }
    
    // 获取用户的所有点赞
    getUserLikes(userId) {
        const user = this.getUserById(userId);
        if (!user || !user.likes) return {};
        
        return user.likes;
    }
}

// 创建用户管理器实例
const userManager = new UserManager();

// Web3 钱包连接
const connectWallet = async () => {
    if (window.ethereum) {
        try {
            const accounts = await window.ethereum.request({
                method: 'eth_requestAccounts'
            });
            console.log('钱包已连接:', accounts[0]);
            document.getElementById('connectWallet').textContent = '已连接';
            document.getElementById('connectWallet').style.backgroundColor = '#00b894';
            
            // 使用钱包地址作为用户ID
            const userId = accounts[0];
            userManager.setCurrentUser(userId);
            
            document.getElementById('wallet-address').textContent = accounts[0].substring(0, 6) + '...' + accounts[0].substring(accounts[0].length - 4);
        } catch (error) {
            console.error('连接钱包失败:', error);
        }
    } else {
        // 如果没有Web3钱包，创建匿名用户
        const anonymousId = userManager.generateUserId();
        userManager.setCurrentUser(anonymousId);
        document.getElementById('connectWallet').textContent = '匿名用户';
        document.getElementById('connectWallet').style.backgroundColor = '#6c757d';
        document.getElementById('wallet-address').textContent = '匿名模式';
    }
};

// 显示/隐藏AI伴学模块
function toggleAICompanion() {
    const companionSection = document.getElementById('ai-companion-section');
    companionSection.style.display = companionSection.style.display === 'flex' ? 'none' : 'flex';
}

// 代码助手功能（使用DeepSeek AI）
async function explainCode() {
    const code = document.getElementById('code-input').value.trim();
    if (!code) {
        document.getElementById('code-output').textContent = '老师~ 先粘贴一下你的代码吧~';
        return;
    }
    
    // 显示加载状态
    document.getElementById('code-output').textContent = '老师，我正在认真分析你的代码呢~ 稍等一下下哦~';
    
    // 使用DeepSeek AI进行代码解释
    const analysis = await deepSeekAI.analyzeCode(code);
    document.getElementById('code-output').textContent = analysis.join('\n\n');
}

async function optimizeCode() {
    const code = document.getElementById('code-input').value.trim();
    if (!code) {
        document.getElementById('code-output').textContent = '老师~ 先让我看看你的代码嘛~';
        return;
    }
    
    // 显示加载状态
    document.getElementById('code-output').textContent = '老师，我正在帮你优化代码呢~ 马上就好啦~';
    
    // 使用DeepSeek AI进行代码优化建议
    const prompt = `老师，请帮我看看这段代码怎么优化更好呢？\n\n${code}\n\n用你温柔的方式给我一些优化建议吧~`;
    const response = await deepSeekAI.generateResponse(prompt);
    document.getElementById('code-output').textContent = response;
}

async function debugCode() {
    const code = document.getElementById('code-input').value.trim();
    if (!code) {
        document.getElementById('code-output').textContent = '老师~ 把有问题的代码给我看看吧~';
        return;
    }
    
    // 显示加载状态
    document.getElementById('code-output').textContent = '老师，我正在帮你找bug呢~ 别着急哦~';
    
    // 使用DeepSeek AI进行代码调试
    const prompt = `老师，这段代码好像有点问题呢~ 帮我看看哪里需要调试吧：\n\n${code}\n\n用你温柔的方式告诉我怎么修复吧~`;
    const response = await deepSeekAI.generateResponse(prompt);
    document.getElementById('code-output').textContent = response;
}

// 发送用户消息
function sendUserMessage() {
    const input = document.getElementById('user-message');
    const message = input.value.trim();
    
    if (message) {
        // 添加用户消息
        const chatMessages = document.getElementById('chat-messages');
        const messageDiv = document.createElement('div');
        messageDiv.className = `message user-message`;
        messageDiv.innerHTML = `<p>${message}</p>`;
        chatMessages.appendChild(messageDiv);
        
        // 清空输入框
        input.value = '';
        
        // 自动滚动到底部
        chatMessages.scrollTop = chatMessages.scrollHeight;
        
        // 延迟生成AI回复
        setTimeout(() => generateCharacterResponse(message), 1000);
    }
}

// 初始化点赞功能
function initializeLikeFunctionality() {
    // 为所有点赞按钮添加点击事件
    document.addEventListener('click', function(e) {
        if (e.target.closest('.btn-like')) {
            const likeButton = e.target.closest('.btn-like');
            const ideaCard = likeButton.closest('.idea-card');
            const ideaId = ideaCard.dataset.ideaId || 'idea-1'; // 如果没有ideaId，使用默认值
            
            handleLikeClick(ideaId, likeButton);
        }
    });
    
    // 更新所有点赞按钮的状态
    updateAllLikeButtons();
}

// 初始化发布想法功能
function initIdeaPosting() {
    const publishButton = document.getElementById('publish-idea');
    if (publishButton) {
        publishButton.addEventListener('click', publishIdea);
    }
    
    // 监听回车键发布想法
    const ideaContent = document.getElementById('idea-content');
    if (ideaContent) {
        ideaContent.addEventListener('keydown', function(e) {
            if (e.key === 'Enter' && e.ctrlKey) {
                publishIdea();
            }
        });
    }
}

// 发布想法
function publishIdea() {
    if (!userManager.currentUser) {
        alert('请先登录后再发布想法');
        return;
    }
    
    const ideaContent = document.getElementById('idea-content');
    const techTag = document.getElementById('tech-tag');
    const ideaPrice = document.getElementById('idea-price');
    
    if (!ideaContent || !techTag || !ideaPrice) {
        alert('发布功能初始化失败，请刷新页面重试');
        return;
    }
    
    const content = ideaContent.value.trim();
    const tag = techTag.value;
    const price = parseInt(ideaPrice.value) || 0;
    
    if (!content) {
        alert('请输入想法内容');
        ideaContent.focus();
        return;
    }
    
    if (content.length > 1000) {
        alert('想法内容不能超过1000个字符');
        return;
    }
    
    if (price < 0) {
        alert('价格不能为负数');
        ideaPrice.focus();
        return;
    }
    
    // 显示AI审查中提示
    const publishButton = document.getElementById('publish-idea');
    const originalText = publishButton.textContent;
    publishButton.textContent = 'AI审查中...';
    publishButton.disabled = true;
    
    // 调用AI审查
    aiReviewIdea(content, tag).then(result => {
        if (result.approved) {
            // 审查通过，发布想法
            const idea = {
                id: 'idea_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9),
                userId: userManager.currentUser.id,
                username: userManager.currentUser.username,
                avatar: userManager.currentUser.avatar,
                content: content,
                tag: tag,
                price: price,
                timestamp: new Date().toISOString(),
                likes: 0,
                comments: 0,
                aiReview: result
            };
            
            // 保存想法
            saveIdea(idea);
            
            // 清空输入框
            ideaContent.value = '';
            ideaPrice.value = '0';
            
            // 重新加载想法列表
            loadIdeas();
            
            // 显示成功提示
            showNotification('想法通过AI审查，发布成功！', 'success');
        } else {
            // 审查不通过，显示原因
            showNotification(`AI审查未通过：${result.reason}`, 'error');
        }
    }).catch(error => {
        console.error('AI审查出错:', error);
        showNotification('AI审查服务暂时不可用，请稍后重试', 'error');
    }).finally(() => {
        // 恢复按钮状态
        publishButton.textContent = originalText;
        publishButton.disabled = false;
    });
}

// AI审查想法
async function aiReviewIdea(content, tag) {
    // 模拟AI审查过程（实际项目中应该调用真实的AI API）
    return new Promise((resolve) => {
        setTimeout(() => {
            // 审查标准：
            // 1. 内容长度至少50字符
            // 2. 必须包含具体的技术实现描述
            // 3. 不能是常见的基础项目
            // 4. 必须具有创新性
            // 5. 开头和内容必须相关
            
            const minLength = 50;
            const commonProjects = [
                'todo', 'todolist', '待办事项', '计算器', 'calculator', '博客', 'blog', 
                '个人网站', 'portfolio', '天气应用', 'weather', '时钟', 'clock'
            ];
            
            const innovationKeywords = [
                '创新', '新颖', '独特', '首创', '突破', '改进', '优化', '智能',
                'AI', '人工智能', '机器学习', '深度学习', '区块链', 'web3',
                '去中心化', '分布式', '微服务', '云原生', '边缘计算'
            ];
            
            // 检查内容长度
            if (content.length < minLength) {
                resolve({
                    approved: false,
                    reason: '内容过于简短，请详细描述你的项目想法（至少50个字符）'
                });
                return;
            }
            
            // 检查是否为常见项目
            const lowerContent = content.toLowerCase();
            const isCommonProject = commonProjects.some(project => 
                lowerContent.includes(project)
            );
            
            if (isCommonProject) {
                resolve({
                    approved: false,
                    reason: '该项目过于常见，请提交更有创新性的想法'
                });
                return;
            }
            
            // 检查创新性
            const hasInnovation = innovationKeywords.some(keyword => 
                content.includes(keyword)
            );
            
            if (!hasInnovation) {
                resolve({
                    approved: false,
                    reason: '项目缺乏创新性，请描述其独特之处和技术突破'
                });
                return;
            }
            
            // 检查技术实现描述
            const techKeywords = [
                '实现', '开发', '构建', '创建', '设计', '架构', '算法',
                '框架', '库', 'API', '接口', '数据库', '前端', '后端'
            ];
            
            const hasTechDescription = techKeywords.some(keyword => 
                content.includes(keyword)
            );
            
            if (!hasTechDescription) {
                resolve({
                    approved: false,
                    reason: '请提供具体的技术实现描述，而不仅仅是概念'
                });
                return;
            }
            
            // 检查开头和内容相关性
            const firstSentence = content.split(/[。.!?\n]/)[0];
            const mainContent = content.substring(firstSentence.length);
            
            // 简单的相关性检查：开头关键词是否在内容中出现
            const firstWords = firstSentence.split(/\s+/).slice(0, 3);
            const hasRelevance = firstWords.some(word => 
                word.length > 2 && mainContent.includes(word)
            );
            
            if (!hasRelevance) {
                resolve({
                    approved: false,
                    reason: '开头和内容缺乏相关性，请确保标题准确反映项目内容'
                });
                return;
            }
            
            // 所有检查通过
            resolve({
                approved: true,
                reason: '项目通过AI审查，具有创新性和技术价值',
                score: Math.floor(Math.random() * 41) + 60 // 60-100分
            });
            
        }, 2000); // 模拟2秒AI处理时间
    });
}

// 保存想法到localStorage
function saveIdea(idea) {
    let ideas = JSON.parse(localStorage.getItem('ideas') || '[]');
    ideas.unshift(idea); // 新想法放在最前面
    localStorage.setItem('ideas', JSON.stringify(ideas));
}

// 加载想法列表
function loadIdeas() {
    const ideasList = document.getElementById('ideas-list');
    if (!ideasList) return;
    
    const ideas = JSON.parse(localStorage.getItem('ideas') || '[]');
    
    ideasList.innerHTML = '';
    
    if (ideas.length === 0) {
        ideasList.innerHTML = `
            <div class="no-ideas">
                <p>暂时无idea，快来分享你的第一个创新项目吧！</p>
            </div>
        `;
        return;
    }
    
    ideas.forEach(idea => {
        const ideaElement = createIdeaElement(idea);
        ideasList.appendChild(ideaElement);
    });
    
    // 重新初始化点赞和评论功能
    initLikeFunctionality();
    initCommentFunctionality();
}

// 创建想法元素
function createIdeaElement(idea) {
    const ideaDiv = document.createElement('div');
    ideaDiv.className = 'idea-card';
    ideaDiv.setAttribute('data-idea-id', idea.id);
    
    const time = new Date(idea.timestamp).toLocaleString('zh-CN');
    const tagClass = `tag ${idea.tag}`;
    const priceDisplay = idea.price > 0 ? `<span class="price-tag">${idea.price} CODE</span>` : '';
    
    ideaDiv.innerHTML = `
        <div class="idea-header">
            <div class="author-info">
                <img src="${idea.avatar || 'images/avatar.svg'}" alt="${idea.username}" class="author-avatar" onerror="this.src='images/avatar.svg'">
                <div class="author-details">
                    <h4 class="author-name">${idea.username}</h4>
                    <span class="post-time">${time}</span>
                </div>
            </div>
            <div class="idea-tags">
                <span class="${tagClass}">${getTagDisplayName(idea.tag)}</span>
                ${priceDisplay}
            </div>
        </div>
        <div class="idea-content">
            <p>${idea.content}</p>
        </div>
        <div class="idea-actions">
            <button class="btn-like" data-idea-id="${idea.id}">
                <span class="like-icon">🤍</span>
                <span class="like-count">0</span>
            </button>
            <button class="btn-comment" data-idea-id="${idea.id}">评论</button>
            <button class="btn-buy" data-idea-id="${idea.id}">购买查看</button>
        </div>
        <div class="comments-section" id="comments-${idea.id}" style="display: none;">
            <div class="comments-list" id="comments-list-${idea.id}"></div>
            <div class="comment-input">
                <textarea class="comment-text" data-idea-id="${idea.id}" placeholder="写下你的评论..."></textarea>
                <button class="btn-submit-comment" data-idea-id="${idea.id}">发表评论</button>
            </div>
        </div>
    `;
    
    return ideaDiv;
}

// 获取标签显示名称
function getTagDisplayName(tag) {
    const tagMap = {
        'javascript': 'JavaScript',
        'python': 'Python',
        'java': 'Java',
        'csharp': 'C#',
        'web3': 'Web3',
        'blockchain': '区块链'
    };
    return tagMap[tag] || tag;
}

// 初始化评论功能
function initCommentFunctionality() {
    // 评论按钮点击事件
    document.querySelectorAll('.btn-comment').forEach(button => {
        button.addEventListener('click', function() {
            const ideaId = this.getAttribute('data-idea-id');
            toggleCommentsSection(ideaId);
        });
    });
    
    // 提交评论按钮事件
    document.querySelectorAll('.btn-submit-comment').forEach(button => {
        button.addEventListener('click', function() {
            const ideaId = this.getAttribute('data-idea-id');
            submitComment(ideaId);
        });
    });
    
    // 评论输入框回车事件
    document.querySelectorAll('.comment-text').forEach(textarea => {
        textarea.addEventListener('keypress', function(e) {
            if (e.key === 'Enter' && e.ctrlKey) {
                const ideaId = this.getAttribute('data-idea-id');
                submitComment(ideaId);
            }
        });
    });
}

// 切换评论区域显示状态
function toggleCommentsSection(ideaId) {
    const commentsSection = document.getElementById(`comments-${ideaId}`);
    const commentButton = document.querySelector(`.btn-comment[data-idea-id="${ideaId}"]`);
    
    if (commentsSection.style.display === 'none' || !commentsSection.style.display) {
        commentsSection.style.display = 'block';
        commentButton.textContent = '收起评论';
        loadComments(ideaId);
    } else {
        commentsSection.style.display = 'none';
        commentButton.textContent = '评论';
    }
}

// 加载评论列表
function loadComments(ideaId) {
    const commentsList = document.getElementById(`comments-list-${ideaId}`);
    const comments = userManager.getComments(ideaId);
    
    commentsList.innerHTML = '';
    
    if (comments.length === 0) {
        commentsList.innerHTML = '<div class="no-comments">暂无评论，快来发表第一条评论吧！</div>';
        return;
    }
    
    comments.forEach(comment => {
        const commentElement = createCommentElement(comment);
        commentsList.appendChild(commentElement);
    });
}

// 创建评论元素
function createCommentElement(comment) {
    const commentDiv = document.createElement('div');
    commentDiv.className = 'comment-item';
    
    const time = new Date(comment.timestamp).toLocaleString('zh-CN');
    
    commentDiv.innerHTML = `
        <img src="${comment.avatar || 'images/avatar.svg'}" alt="${comment.username}" class="comment-avatar" onerror="this.src='images/avatar.svg'">
        <div class="comment-content">
            <div class="comment-author">${comment.username}</div>
            <p class="comment-text">${comment.text}</p>
            <div class="comment-time">${time}</div>
        </div>
    `;
    
    return commentDiv;
}

// 提交评论
function submitComment(ideaId) {
    if (!userManager.currentUser) {
        alert('请先登录后再发表评论');
        return;
    }
    
    const commentTextarea = document.querySelector(`.comment-text[data-idea-id="${ideaId}"]`);
    const commentText = commentTextarea.value.trim();
    
    if (!commentText) {
        alert('请输入评论内容');
        return;
    }
    
    if (commentText.length > 500) {
        alert('评论内容不能超过500个字符');
        return;
    }
    
    const comment = userManager.addComment(ideaId, commentText);
    if (comment) {
        // 清空输入框
        commentTextarea.value = '';
        
        // 重新加载评论列表
        loadComments(ideaId);
        
        // 更新评论数量显示
        updateCommentCount(ideaId);
    }
}

// 更新评论数量显示
function updateCommentCount(ideaId) {
    const commentButton = document.querySelector(`.btn-comment[data-idea-id="${ideaId}"]`);
    const commentCount = userManager.getCommentCount(ideaId);
    
    if (commentCount > 0) {
        commentButton.textContent = `评论(${commentCount})`;
    } else {
        commentButton.textContent = '评论';
    }
}

// 处理点赞点击
function handleLikeClick(ideaId, likeButton) {
    if (!userManager.currentUser) {
        alert('请先连接钱包或使用匿名模式');
        return;
    }
    
    const isLiked = userManager.toggleLike(ideaId);
    updateLikeButton(likeButton, isLiked, ideaId);
}

// 更新点赞按钮状态
function updateLikeButton(likeButton, isLiked, ideaId) {
    const icon = likeButton.querySelector('i');
    const likeCount = userManager.getLikeCount(ideaId);
    
    if (isLiked) {
        icon.className = 'fas fa-thumbs-up';
        likeButton.style.backgroundColor = '#3498db';
        likeButton.style.color = 'white';
    } else {
        icon.className = 'far fa-thumbs-up';
        likeButton.style.backgroundColor = '';
        likeButton.style.color = '';
    }
    
    // 更新点赞计数
    likeButton.innerHTML = `<i class="${icon.className}"></i> 点赞 (${likeCount})`;
}

// 更新所有点赞按钮的状态
function updateAllLikeButtons() {
    const likeButtons = document.querySelectorAll('.btn-like');
    likeButtons.forEach(button => {
        const ideaCard = button.closest('.idea-card');
        const ideaId = ideaCard.dataset.ideaId || 'idea-1';
        const isLiked = userManager.isLiked(ideaId);
        const likeCount = userManager.getLikeCount(ideaId);
        
        const icon = button.querySelector('i');
        if (isLiked) {
            icon.className = 'fas fa-thumbs-up';
            button.style.backgroundColor = '#3498db';
            button.style.color = 'white';
        } else {
            icon.className = 'far fa-thumbs-up';
            button.style.backgroundColor = '';
            button.style.color = '';
        }
        
        button.innerHTML = `<i class="${icon.className}"></i> 点赞 (${likeCount})`;
    });
}

// 生成角色回复（使用DeepSeek AI）
async function generateCharacterResponse(userMessage) {
    // 使用DeepSeek AI生成智能回复
    const aiResponse = await deepSeekAI.generateResponse(userMessage);
    
    const chatMessages = document.getElementById('chat-messages');
    const messageDiv = document.createElement('div');
    messageDiv.className = `message character-message`;
    messageDiv.innerHTML = `<p>${aiResponse}</p>`;
    chatMessages.appendChild(messageDiv);
    
    // 自动滚动到底部
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

// 创建images目录
function createImagesDirectory() {
    const fs = require('fs');
    const dir = './images';
    
    if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
        console.log('创建images目录成功');
    }
}

// API配置管理
class APIConfigManager {
    constructor() {
        this.config = this.loadConfig();
    }
    
    loadConfig() {
        const saved = localStorage.getItem('deepseek_api_config');
        if (saved) {
            return JSON.parse(saved);
        }
        return {
            apiKey: '',
            baseUrl: 'https://api.deepseek.com',
            model: 'deepseek-chat',
            maxTokens: 2048,
            temperature: 0.7
        };
    }
    
    saveConfig(config) {
        this.config = { ...this.config, ...config };
        localStorage.setItem('deepseek_api_config', JSON.stringify(this.config));
        return this.config;
    }
    
    getConfig() {
        return this.config;
    }
    
    async testConnection() {
        if (!this.config.apiKey) {
            throw new Error('请先设置API密钥');
        }
        
        try {
            const response = await fetch(`${this.config.baseUrl}/chat/completions`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${this.config.apiKey}`
                },
                body: JSON.stringify({
                    model: this.config.model,
                    messages: [
                        { role: 'system', content: 'You are a helpful assistant.' },
                        { role: 'user', content: 'Hello! Please respond with just "OK" to confirm the connection.' }
                    ],
                    max_tokens: 50,
                    temperature: 0.1,
                    stream: false
                })
            });
            
            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                throw new Error(`API连接失败: ${response.status} ${response.statusText}`);
            }
            
            const data = await response.json();
            return { success: true, message: 'API连接成功！' };
        } catch (error) {
            return { success: false, message: error.message };
        }
    }
}

// 创建API配置管理器实例
const apiConfigManager = new APIConfigManager();

// API配置界面功能
function initAPIConfig() {
    const config = apiConfigManager.getConfig();
    
    // 填充表单
    document.getElementById('api-key-input').value = config.apiKey;
    document.getElementById('api-base-url').value = config.baseUrl;
    document.getElementById('model-select').value = config.model;
    document.getElementById('max-tokens').value = config.maxTokens;
    document.getElementById('temperature').value = config.temperature;
    document.getElementById('temperature-value').textContent = config.temperature;
    
    // 温度滑块事件
    document.getElementById('temperature').addEventListener('input', (e) => {
        document.getElementById('temperature-value').textContent = e.target.value;
    });
    
    // 测试连接按钮
    document.getElementById('test-api-connection').addEventListener('click', testAPIConnection);
    
    // 保存配置按钮
    document.getElementById('save-api-config').addEventListener('click', saveAPIConfig);
    
    // 重置配置按钮
    document.getElementById('reset-api-config').addEventListener('click', resetAPIConfig);
    
    // 模态框关闭事件
    document.querySelectorAll('.close-modal').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.target.closest('.modal').style.display = 'none';
        });
    });
    
    // API配置按钮
    document.getElementById('api-config-btn').addEventListener('click', () => {
        document.getElementById('api-config-modal').style.display = 'flex';
    });
    
    // 点击模态框外部关闭
    document.getElementById('api-config-modal').addEventListener('click', (e) => {
        if (e.target.id === 'api-config-modal') {
            e.target.style.display = 'none';
        }
    });
}

async function testAPIConnection() {
    const testBtn = document.getElementById('test-api-connection');
    const statusIndicator = document.getElementById('api-status-indicator');
    const statusDot = statusIndicator.querySelector('.status-dot');
    const statusText = statusIndicator.querySelector('.status-text');
    
    // 更新状态为连接中
    testBtn.disabled = true;
    statusDot.className = 'status-dot connecting';
    statusText.textContent = '连接中...';
    
    try {
        const result = await apiConfigManager.testConnection();
        
        if (result.success) {
            statusDot.className = 'status-dot connected';
            statusText.textContent = '连接成功';
            showNotification(result.message, 'success');
        } else {
            statusDot.className = 'status-dot';
            statusText.textContent = '连接失败';
            showNotification(result.message, 'error');
        }
    } catch (error) {
        statusDot.className = 'status-dot';
        statusText.textContent = '连接失败';
        showNotification('测试连接时发生错误: ' + error.message, 'error');
    } finally {
        testBtn.disabled = false;
    }
}

function saveAPIConfig() {
    const config = {
        apiKey: document.getElementById('api-key-input').value.trim(),
        baseUrl: document.getElementById('api-base-url').value.trim(),
        model: document.getElementById('model-select').value,
        maxTokens: parseInt(document.getElementById('max-tokens').value),
        temperature: parseFloat(document.getElementById('temperature').value)
    };
    
    if (!config.apiKey) {
        showNotification('请填写API密钥', 'error');
        return;
    }
    
    apiConfigManager.saveConfig(config);
    
    // 更新DeepSeekAI实例的配置
    deepSeekAI.updateConfig(config);
    
    showNotification('API配置已保存', 'success');
    document.getElementById('api-config-modal').style.display = 'none';
}

function resetAPIConfig() {
    if (confirm('确定要重置API配置吗？这将清除所有设置。')) {
        localStorage.removeItem('deepseek_api_config');
        apiConfigManager.config = apiConfigManager.loadConfig();
        initAPIConfig();
        showNotification('API配置已重置', 'success');
    }
}

function showNotification(message, type = 'info') {
    // 创建通知元素
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 15px 20px;
        border-radius: 5px;
        color: white;
        font-weight: 600;
        z-index: 10000;
        animation: slideIn 0.3s ease;
        ${type === 'success' ? 'background: #16a34a;' : ''}
        ${type === 'error' ? 'background: #dc2626;' : ''}
        ${type === 'info' ? 'background: #3b82f6;' : ''}
    `;
    
    document.body.appendChild(notification);
    
    // 3秒后自动移除
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 300);
    }, 3000);
}

// 添加通知动画样式
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
    @keyframes slideOut {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(100%); opacity: 0; }
    }
`;
document.head.appendChild(style);

// 头像上传功能
function initAvatarUpload() {
    const uploadBtn = document.getElementById('upload-avatar-btn');
    const avatarModal = document.getElementById('avatar-upload-modal');
    const fileInput = document.getElementById('avatar-file-input');
    const selectBtn = document.getElementById('select-avatar-btn');
    const previewImg = document.getElementById('avatar-preview');
    const cropBtn = document.getElementById('crop-avatar');
    const saveBtn = document.getElementById('save-avatar');
    const cancelBtn = document.getElementById('cancel-avatar');
    
    // 检查元素是否存在
    if (!uploadBtn || !avatarModal || !fileInput || !selectBtn || !previewImg || !cropBtn || !saveBtn || !cancelBtn) {
        console.warn('头像上传功能所需元素未找到，跳过初始化');
        return;
    }
    
    // 打开上传模态框
    uploadBtn.addEventListener('click', () => {
        avatarModal.style.display = 'flex';
    });
    
    // 选择图片按钮点击事件
    selectBtn.addEventListener('click', () => {
        fileInput.click();
    });
    
    // 选择文件
    fileInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (!file) return;
        
        // 检查文件类型
        const validTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
        if (!validTypes.includes(file.type)) {
            showNotification('请选择有效的图片格式（JPG、PNG、GIF、WebP）', 'error');
            return;
        }
        
        // 检查文件大小（限制为2MB）
        if (file.size > 2 * 1024 * 1024) {
            showNotification('图片大小不能超过2MB', 'error');
            return;
        }
        
        // 预览图片
        const reader = new FileReader();
        reader.onload = (e) => {
            previewImg.src = e.target.result;
            previewImg.style.display = 'block';
            cropBtn.disabled = false;
            saveBtn.disabled = false;
        };
        reader.readAsDataURL(file);
    });
    
    // 裁剪头像（简单实现）
    cropBtn.addEventListener('click', () => {
        // 这里可以实现更复杂的裁剪功能
        // 目前只是简单的确认裁剪
        showNotification('头像已裁剪完成', 'success');
    });
    
    // 保存头像
    saveBtn.addEventListener('click', () => {
        if (!previewImg.src || previewImg.src === '') {
            showNotification('请先选择头像图片', 'error');
            return;
        }
        
        // 保存到当前用户的头像
        if (userManager.currentUser) {
            userManager.saveUserAvatar(userManager.currentUser.id, previewImg.src);
            showNotification('头像上传成功！', 'success');
        } else {
            showNotification('请先连接钱包或登录', 'error');
        }
        
        avatarModal.style.display = 'none';
        
        // 重置表单
        fileInput.value = '';
        previewImg.style.display = 'none';
        cropBtn.disabled = true;
        saveBtn.disabled = true;
    });
    
    // 取消上传
    cancelBtn.addEventListener('click', () => {
        avatarModal.style.display = 'none';
        fileInput.value = '';
        previewImg.style.display = 'none';
        cropBtn.disabled = true;
        saveBtn.disabled = true;
    });
    
    // 加载当前用户的头像
    if (userManager.currentUser) {
        const userAvatars = document.querySelectorAll('#user-avatar, .author-avatar, .user-card-avatar');
        userAvatars.forEach(avatar => {
            avatar.src = userManager.currentUser.avatar;
        });
    }
    
    // 初始化点赞功能
    initializeLikeFunctionality();
}

// 恢复用户状态
function restoreUserState() {
    const savedUserId = localStorage.getItem('current_user_id');
    if (savedUserId) {
        // 检查用户是否存在
        const user = userManager.getUser(savedUserId);
        if (user) {
            userManager.setCurrentUser(savedUserId);
            console.log('用户状态已恢复:', user.username);
        } else {
            console.log('保存的用户不存在，创建新用户');
            // 如果保存的用户不存在，创建匿名用户
            const anonymousId = userManager.generateUserId();
            userManager.setCurrentUser(anonymousId);
        }
    } else {
        console.log('没有保存的用户状态');
    }
}

// 事件监听器
window.addEventListener('DOMContentLoaded', () => {
    // 加载保存的主题
    loadSavedTheme();
    
    // 恢复用户状态
    restoreUserState();
    
    // 初始化API配置
    initAPIConfig();
    
    // 初始化头像上传功能
    initAvatarUpload();
    
    // 初始化评论功能
    initCommentFunctionality();
    
    // 初始化发布想法功能
    initIdeaPosting();
    
    // 加载想法列表
    loadIdeas();
    
    // 连接钱包按钮
    document.getElementById('connectWallet').addEventListener('click', connectWallet);
    
    // 主题切换按钮
    document.getElementById('theme-day').addEventListener('click', () => setTheme('day'));
    document.getElementById('theme-night').addEventListener('click', () => setTheme('night'));
    document.getElementById('theme-extreme').addEventListener('click', () => setTheme('extreme'));
    
    // AI伴学模块相关事件
    document.getElementById('ai-companion-link').addEventListener('click', (e) => {
        e.preventDefault();
        toggleAICompanion();
    });
    
    document.getElementById('close-companion').addEventListener('click', toggleAICompanion);
    
    // 聊天功能
    document.getElementById('send-message').addEventListener('click', sendUserMessage);
    document.getElementById('user-message').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            sendUserMessage();
        }
    });
    
    // 代码助手功能
    document.getElementById('explain-code').addEventListener('click', explainCode);
    document.getElementById('optimize-code').addEventListener('click', optimizeCode);
    document.getElementById('debug-code').addEventListener('click', debugCode);
    
    // 模拟砂狼白子表情变化（通过CSS动画实现）
    const characterImage = document.getElementById('character-image');
    setInterval(() => {
        // 添加动画类
        characterImage.classList.add('pulse-animation');
        // 一段时间后移除动画类
        setTimeout(() => {
            characterImage.classList.remove('pulse-animation');
        }, 1000);
    }, 5000);
    
    // 点击模态框外部关闭
    document.querySelectorAll('.modal').forEach(modal => {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.style.display = 'none';
            }
        });
    });
    
    // 关闭模态框按钮
    document.querySelectorAll('.close-modal').forEach(btn => {
        btn.addEventListener('click', () => {
            const modal = btn.closest('.modal');
            modal.style.display = 'none';
        });
    });
    
    // 充值和提现按钮
    document.getElementById('btn-recharge').addEventListener('click', () => {
        document.getElementById('recharge-modal').style.display = 'flex';
        
        // 为充值金额按钮添加点击事件
        document.querySelectorAll('.amount-btn').forEach(btn => {
            btn.addEventListener('click', function() {
                // 移除其他按钮的active类
                document.querySelectorAll('.amount-btn').forEach(b => b.classList.remove('active'));
                // 添加active类到当前按钮
                this.classList.add('active');
                // 清空自定义金额输入框
                const customAmountInput = document.getElementById('custom-amount');
                if (customAmountInput) customAmountInput.value = '';
            });
        });
    });
    
    document.getElementById('btn-withdraw').addEventListener('click', () => {
        document.getElementById('withdraw-modal').style.display = 'flex';
        
        // 更新可用余额显示
        if (userManager.currentUser) {
            const availableBalanceElement = document.getElementById('available-balance');
            if (availableBalanceElement) {
                availableBalanceElement.textContent = userManager.currentUser.balance;
            }
        }
    });
    
    // 确认充值和提现
    document.querySelector('.btn-confirm-recharge').addEventListener('click', () => {
        const customAmountInput = document.getElementById('custom-amount');
        const selectedAmountBtn = document.querySelector('.amount-btn.active');
        
        let amount = 0;
        
        // 优先使用自定义金额
        if (customAmountInput && customAmountInput.value) {
            amount = parseInt(customAmountInput.value);
        } else if (selectedAmountBtn) {
            // 使用选中的固定金额
            amount = parseInt(selectedAmountBtn.textContent.replace(' CODE', ''));
        }
        
        if (amount <= 0) {
            showNotification('请输入有效的充值金额', 'error');
            return;
        }
        
        // 调用余额更新方法
        if (userManager.updateBalance(amount)) {
            document.getElementById('recharge-modal').style.display = 'none';
            // 重置表单
            if (customAmountInput) customAmountInput.value = '';
            if (selectedAmountBtn) selectedAmountBtn.classList.remove('active');
        }
    });
    
    document.querySelector('.btn-confirm-withdraw').addEventListener('click', () => {
        const withdrawAmountInput = document.getElementById('withdraw-amount');
        const withdrawAddressInput = document.getElementById('withdraw-address');
        
        if (!withdrawAmountInput || !withdrawAddressInput) {
            showNotification('提现表单元素未找到', 'error');
            return;
        }
        
        const amount = parseInt(withdrawAmountInput.value);
        const address = withdrawAddressInput.value.trim();
        
        if (amount <= 0) {
            showNotification('请输入有效的提现金额', 'error');
            return;
        }
        
        if (!address) {
            showNotification('请输入提现地址', 'error');
            return;
        }
        
        // 调用余额更新方法（负数为提现）
        if (userManager.updateBalance(-amount)) {
            document.getElementById('withdraw-modal').style.display = 'none';
            // 重置表单
            withdrawAmountInput.value = '';
            withdrawAddressInput.value = '';
        }
    });
    
    // 个人资料功能
    document.getElementById('btn-profile').addEventListener('click', function() {
        document.getElementById('profile-modal').style.display = 'flex';
        loadProfileData();
        // 重置为查看模式
        setProfileEditMode(false);
    });
    
    // 编辑个人资料按钮
    document.getElementById('edit-profile-btn').addEventListener('click', function() {
        setProfileEditMode(true);
    });
    
    // 取消编辑按钮
    document.getElementById('cancel-edit').addEventListener('click', function() {
        setProfileEditMode(false);
        loadProfileData(); // 重新加载原始数据
    });
    
    // 更换头像按钮
    document.getElementById('change-avatar-btn').addEventListener('click', function() {
        document.getElementById('profile-modal').style.display = 'none';
        document.getElementById('avatar-upload-modal').style.display = 'flex';
    });
    
    // 保存个人资料
    document.getElementById('save-profile').addEventListener('click', saveProfileData);
    
    // 重置个人资料
    document.getElementById('reset-profile').addEventListener('click', resetProfileData);
});

// 加载个人资料数据
function loadProfileData() {
    if (!userManager.currentUser) {
        showNotification('请先连接钱包或登录', 'error');
        return;
    }
    
    const user = userManager.currentUser;
    const userStats = userManager.getUserStats();
    
    // 设置头像
    const profileAvatar = document.getElementById('profile-avatar');
    if (profileAvatar) {
        profileAvatar.src = user.avatar || 'images/avatar.svg';
    }
    
    // 设置用户名
    const usernameInput = document.getElementById('profile-username');
    if (usernameInput) {
        usernameInput.value = user.username || '匿名用户';
    }
    
    // 设置邮箱
    const emailInput = document.getElementById('profile-email');
    if (emailInput) {
        emailInput.value = user.email || '';
    }
    
    // 设置个人简介
    const bioInput = document.getElementById('profile-bio');
    if (bioInput) {
        bioInput.value = user.bio || '';
    }
    
    // 设置统计数据
    const balanceElement = document.getElementById('profile-balance');
    const createdElement = document.getElementById('profile-created');
    const ideasElement = document.getElementById('profile-ideas');
    const likesElement = document.getElementById('profile-likes');
    
    if (balanceElement && userStats) {
        balanceElement.textContent = userStats.balance || 0;
    }
    
    if (createdElement && userStats) {
        createdElement.textContent = userStats.createdAt ? new Date(userStats.createdAt).toLocaleDateString() : '--';
    }
    
    if (ideasElement && userStats) {
        ideasElement.textContent = userStats.ideasCount || 0;
    }
    
    if (likesElement && userStats) {
        likesElement.textContent = userStats.likesCount || 0;
    }
}

// 保存个人资料
function saveProfileData() {
    if (!userManager.currentUser) {
        showNotification('请先连接钱包或登录', 'error');
        return;
    }
    
    const usernameInput = document.getElementById('profile-username');
    const emailInput = document.getElementById('profile-email');
    const bioInput = document.getElementById('profile-bio');
    
    if (!usernameInput || !emailInput || !bioInput) {
        showNotification('个人资料表单元素未找到', 'error');
        return;
    }
    
    const username = usernameInput.value.trim();
    const email = emailInput.value.trim();
    const bio = bioInput.value.trim();
    
    if (!username) {
        showNotification('请输入用户名', 'error');
        return;
    }
    
    // 验证邮箱格式
    if (email && !isValidEmail(email)) {
        showNotification('请输入有效的邮箱地址', 'error');
        return;
    }
    
    // 使用新的用户信息更新方法
    const userInfo = {
        username: username,
        email: email,
        bio: bio
    };
    
    if (userManager.updateUserInfo(userInfo)) {
        showNotification('个人资料保存成功！', 'success');
        document.getElementById('profile-modal').style.display = 'none';
    } else {
        showNotification('个人资料保存失败', 'error');
    }
}

// 重置个人资料
function resetProfileData() {
    loadProfileData();
    showNotification('个人资料已重置', 'info');
}

// 验证邮箱格式
function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

// 设置个人资料编辑模式
function setProfileEditMode(isEditMode) {
    const usernameInput = document.getElementById('profile-username');
    const emailInput = document.getElementById('profile-email');
    const bioInput = document.getElementById('profile-bio');
    const profileActions = document.getElementById('profile-actions');
    const editProfileBtn = document.getElementById('edit-profile-btn');
    
    if (!usernameInput || !emailInput || !bioInput || !profileActions || !editProfileBtn) {
        return;
    }
    
    // 设置输入框的只读状态
    usernameInput.readOnly = !isEditMode;
    emailInput.readOnly = !isEditMode;
    bioInput.readOnly = !isEditMode;
    
    // 显示/隐藏操作按钮
    if (isEditMode) {
        profileActions.style.display = 'flex';
        editProfileBtn.style.display = 'none';
        
        // 自动聚焦到用户名输入框
        setTimeout(() => {
            usernameInput.focus();
        }, 100);
    } else {
        profileActions.style.display = 'none';
        editProfileBtn.style.display = 'flex';
    }
}