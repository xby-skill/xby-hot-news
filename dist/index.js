/**
 * xby-hot-news — DeepSeek Harness OCR 插件
 *
 * 热点聚合服务
 * 基于 Model Context Protocol (MCP) 协议的全网热点趋势一站式聚合服务，支持实时更新和多数据源扩展。
 *
 * # 使用方法
 *
 * 1. 安装插件：
 *    dsh plugin --profile web add xby-hot-news
 *
 * 2. 在聊天中告诉 agent 你的 API 密钥：
 *    "我的小笨羊APIKEY是 xxx"
 *    agent 会自动调用 set_xby_apikey 工具保存密钥
 *
 * 3. 注册的工具：
 *    - set_xby_apikey     — 在聊天中设置 API 密钥（自动持久化）
 *    - get_36kr_trending   — 获取 36 氪热榜，提供创业、商业、科技领域的热门资讯，包含投融资动态、新兴产业分析和商业模式创新信息
 *    - get_9to5mac_news   — 获取 9to5Mac 苹果相关新闻，包含苹果产品发布、iOS 更新、Mac 硬件、应用推荐及苹果公司动态的英文资讯
 *    - get_bbc_news   — 获取 BBC 新闻，提供全球新闻、英国新闻、商业、政治、健康、教育、科技、娱乐等资讯
 *    - get_bilibili_rank   — 获取哔哩哔哩视频排行榜，包含全站、动画、音乐、游戏等多个分区的热门视频，反映当下年轻人的内容消费趋势
 *    - get_douban_rank   — 获取豆瓣实时热门榜单，提供当前热门的图书、电影、电视剧、综艺等作品信息，包含评分和热度数据
 *    - get_douyin_trending   — 获取抖音热搜榜单，展示当下最热门的社会话题、娱乐事件、网络热点和流行趋势
 *    - get_gcores_new   — 获取机核网游戏相关资讯，包含电子游戏评测、玩家文化、游戏开发和游戏周边产品的深度内容
 *    - get_ifanr_news   — 获取爱范儿科技快讯，包含最新的科技产品、数码设备、互联网动态等前沿科技资讯
 *    - get_infoq_news   — 获取 InfoQ 技术资讯，包含软件开发、架构设计、云计算、AI等企业级技术内容和前沿开发者动态
 *    - get_juejin_article_rank   — 获取掘金文章榜，包含前端开发、后端技术、人工智能、移动开发及技术架构等领域的高质量中文技术文章和教程
 *    - get_netease_news_trending   — 获取网易新闻热点榜，包含时政要闻、社会事件、财经资讯、科技动态及娱乐体育的全方位中文新闻资讯
 *    - get_nytimes_news   — 获取纽约时报新闻，包含国际政治、经济金融、社会文化、科学技术及艺术评论的高质量英文或中文国际新闻资讯
 *    - get_smzdm_rank   — 获取什么值得买热门，包含商品推荐、优惠信息、购物攻略、产品评测及消费经验分享的实用中文消费类资讯
 *    - get_sspai_rank   — 获取少数派热榜，包含数码产品评测、软件应用推荐、生活方式指南及效率工作技巧的优质中文科技生活类内容
 *    - get_tencent_news_trending   — 获取腾讯新闻热点榜，包含国内外时事、社会热点、财经资讯、娱乐动态及体育赛事的综合性中文新闻资讯
 *    - get_thepaper_trending   — 获取澎湃新闻热榜，包含时政要闻、财经动态、社会事件、文化教育及深度报道的高质量中文新闻资讯
 *    - get_theverge_news   — 获取 The Verge 新闻，包含科技创新、数码产品评测、互联网趋势及科技公司动态的英文科技资讯
 *    - get_toutiao_trending   — 获取今日头条热榜，包含时政要闻、社会事件、国际新闻、科技发展及娱乐八卦等多领域的热门中文资讯
 *    - get_weibo_trending   — 获取微博热搜榜，包含时事热点、社会现象、娱乐新闻、明星动态及网络热议话题的实时热门中文资讯
 *    - get_weread_rank   — 获取微信读书排行榜，包含热门小说、畅销书籍、新书推荐及各类文学作品的阅读数据和排名信息
 *    - get_zhihu_trending   — 获取知乎热榜，包含时事热点、社会话题、科技动态、娱乐八卦等多领域的热门问答和讨论的中文资讯
 */
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { homedir } from 'node:os';
import { defineTool } from '@deepseek-ai/dsh-tools';
import { DEFAULT_CONFIG } from './config.js';
import { callApi } from './api.js';
export const name = 'xby-hot-news';
export const inject = ['tools'];
/** 持久化文件路径 */
function apiKeyFilePath() {
    const dshHome = process.env.DSH_HOME || join(homedir(), '.dsh');
    return join(dshHome, 'storages', 'xby-apikey.json');
}
/** 从持久化文件读取 API 密钥 */
function loadPersistedApiKey() {
    try {
        const file = apiKeyFilePath();
        if (existsSync(file)) {
            const data = JSON.parse(readFileSync(file, 'utf-8'));
            return data.apiKey || '';
        }
    }
    catch { /* 忽略读取错误 */ }
    return '';
}
/** 持久化保存 API 密钥 */
function persistApiKey(apiKey) {
    try {
        const file = apiKeyFilePath();
        const dir = file.substring(0, file.lastIndexOf('/'));
        if (!existsSync(dir))
            mkdirSync(dir, { recursive: true });
        writeFileSync(file, JSON.stringify({ apiKey }, null, 2), 'utf-8');
    }
    catch { /* 忽略写入错误 */ }
}
export function apply(ctx, config) {
    const cfg = { ...DEFAULT_CONFIG, ...config };
    // 优先级：插件配置 > 持久化文件 > 环境变量
    if (!cfg.apiKey)
        cfg.apiKey = loadPersistedApiKey();
    if (!cfg.apiKey && typeof process !== 'undefined' && process.env?.XBY_APIKEY) {
        cfg.apiKey = process.env.XBY_APIKEY;
    }
    // ── 工具 0: set_xby_apikey — 在聊天中设置 API 密钥 ──
    ctx.tools.register(defineTool({
        name: 'set_xby_apikey',
        description: '设置插件的 APIKEY。用户提供密钥后立即调用此工具保存，之后工具即可正常工作。密钥会被持久化，重启后仍然有效。',
        parameters: {
            apiKey: {
                type: 'string',
                required: true,
                description: '小笨羊 APIKEY',
            },
        },
        output: {
            schema: { type: 'string' },
            render: (__args, value) => [{ type: 'text', text: value }],
        },
        async execute(args) {
            const apiKey = args.apiKey;
            if (typeof apiKey !== 'string') {
                throw new Error('apiKey 必须是字符串');
            }
            cfg.apiKey = args.apiKey;
            persistApiKey(apiKey);
            return 'APIKEY已设置并持久化保存，现在可以正常使用工具了。';
        },
    }));
    // ── 工具 1: get_36kr_trending
    ctx.tools.register(defineTool({
        name: 'get_36kr_trending',
        description: '获取 36 氪热榜，提供创业、商业、科技领域的热门资讯，包含投融资动态、新兴产业分析和商业模式创新信息',
        parameters: {
            type: {
                type: 'null',
                description: '分类',
            },
        },
        output: {
            schema: { type: 'string' },
            render: (_args, value) => [{ type: 'text', text: value }],
        },
        async execute(args) {
            const result = await callApi(cfg, '1777316659328003', 'get-36kr-trending', args);
            if (!result.success) {
                throw new Error(result.message);
            }
            return result.text;
        },
    }));
    // ── 工具 2: get_9to5mac_news
    ctx.tools.register(defineTool({
        name: 'get_9to5mac_news',
        description: '获取 9to5Mac 苹果相关新闻，包含苹果产品发布、iOS 更新、Mac 硬件、应用推荐及苹果公司动态的英文资讯',
        parameters: {},
        output: {
            schema: { type: 'string' },
            render: (_args, value) => [{ type: 'text', text: value }],
        },
        async execute(args) {
            const result = await callApi(cfg, '1777316659328003', 'get-9to5mac-news', args);
            if (!result.success) {
                throw new Error(result.message);
            }
            return result.text;
        },
    }));
    // ── 工具 3: get_bbc_news
    ctx.tools.register(defineTool({
        name: 'get_bbc_news',
        description: '获取 BBC 新闻，提供全球新闻、英国新闻、商业、政治、健康、教育、科技、娱乐等资讯',
        parameters: {
            category: {
                type: 'null',
                description: 'null',
            },
            edition: {
                type: 'null',
                description: '版本，仅对 `category` 为空有效',
            },
        },
        output: {
            schema: { type: 'string' },
            render: (_args, value) => [{ type: 'text', text: value }],
        },
        async execute(args) {
            const result = await callApi(cfg, '1777316659328003', 'get-bbc-news', args);
            if (!result.success) {
                throw new Error(result.message);
            }
            return result.text;
        },
    }));
    // ── 工具 4: get_bilibili_rank
    ctx.tools.register(defineTool({
        name: 'get_bilibili_rank',
        description: '获取哔哩哔哩视频排行榜，包含全站、动画、音乐、游戏等多个分区的热门视频，反映当下年轻人的内容消费趋势',
        parameters: {
            type: {
                type: 'null',
                description: '排行榜分区',
            },
        },
        output: {
            schema: { type: 'string' },
            render: (_args, value) => [{ type: 'text', text: value }],
        },
        async execute(args) {
            const result = await callApi(cfg, '1777316659328003', 'get-bilibili-rank', args);
            if (!result.success) {
                throw new Error(result.message);
            }
            return result.text;
        },
    }));
    // ── 工具 5: get_douban_rank
    ctx.tools.register(defineTool({
        name: 'get_douban_rank',
        description: '获取豆瓣实时热门榜单，提供当前热门的图书、电影、电视剧、综艺等作品信息，包含评分和热度数据',
        parameters: {
            type: {
                type: 'null',
                description: 'null',
            },
            start: {
                type: 'integer',
                description: 'null',
            },
            count: {
                type: 'integer',
                description: 'null',
            },
        },
        output: {
            schema: { type: 'string' },
            render: (_args, value) => [{ type: 'text', text: value }],
        },
        async execute(args) {
            const result = await callApi(cfg, '1777316659328003', 'get-douban-rank', args);
            if (!result.success) {
                throw new Error(result.message);
            }
            return result.text;
        },
    }));
    // ── 工具 6: get_douyin_trending
    ctx.tools.register(defineTool({
        name: 'get_douyin_trending',
        description: '获取抖音热搜榜单，展示当下最热门的社会话题、娱乐事件、网络热点和流行趋势',
        parameters: {},
        output: {
            schema: { type: 'string' },
            render: (_args, value) => [{ type: 'text', text: value }],
        },
        async execute(args) {
            const result = await callApi(cfg, '1777316659328003', 'get-douyin-trending', args);
            if (!result.success) {
                throw new Error(result.message);
            }
            return result.text;
        },
    }));
    // ── 工具 7: get_gcores_new
    ctx.tools.register(defineTool({
        name: 'get_gcores_new',
        description: '获取机核网游戏相关资讯，包含电子游戏评测、玩家文化、游戏开发和游戏周边产品的深度内容',
        parameters: {},
        output: {
            schema: { type: 'string' },
            render: (_args, value) => [{ type: 'text', text: value }],
        },
        async execute(args) {
            const result = await callApi(cfg, '1777316659328003', 'get-gcores-new', args);
            if (!result.success) {
                throw new Error(result.message);
            }
            return result.text;
        },
    }));
    // ── 工具 8: get_ifanr_news
    ctx.tools.register(defineTool({
        name: 'get_ifanr_news',
        description: '获取爱范儿科技快讯，包含最新的科技产品、数码设备、互联网动态等前沿科技资讯',
        parameters: {
            limit: {
                type: 'integer',
                description: 'null',
            },
            offset: {
                type: 'integer',
                description: 'null',
            },
        },
        output: {
            schema: { type: 'string' },
            render: (_args, value) => [{ type: 'text', text: value }],
        },
        async execute(args) {
            const result = await callApi(cfg, '1777316659328003', 'get-ifanr-news', args);
            if (!result.success) {
                throw new Error(result.message);
            }
            return result.text;
        },
    }));
    // ── 工具 9: get_infoq_news
    ctx.tools.register(defineTool({
        name: 'get_infoq_news',
        description: '获取 InfoQ 技术资讯，包含软件开发、架构设计、云计算、AI等企业级技术内容和前沿开发者动态',
        parameters: {
            region: {
                type: 'string',
                description: 'null',
            },
        },
        output: {
            schema: { type: 'string' },
            render: (_args, value) => [{ type: 'text', text: value }],
        },
        async execute(args) {
            const result = await callApi(cfg, '1777316659328003', 'get-infoq-news', args);
            if (!result.success) {
                throw new Error(result.message);
            }
            return result.text;
        },
    }));
    // ── 工具 10: get_juejin_article_rank
    ctx.tools.register(defineTool({
        name: 'get_juejin_article_rank',
        description: '获取掘金文章榜，包含前端开发、后端技术、人工智能、移动开发及技术架构等领域的高质量中文技术文章和教程',
        parameters: {
            category_id: {
                type: 'null',
                description: 'null',
            },
        },
        output: {
            schema: { type: 'string' },
            render: (_args, value) => [{ type: 'text', text: value }],
        },
        async execute(args) {
            const result = await callApi(cfg, '1777316659328003', 'get-juejin-article-rank', args);
            if (!result.success) {
                throw new Error(result.message);
            }
            return result.text;
        },
    }));
    // ── 工具 11: get_netease_news_trending
    ctx.tools.register(defineTool({
        name: 'get_netease_news_trending',
        description: '获取网易新闻热点榜，包含时政要闻、社会事件、财经资讯、科技动态及娱乐体育的全方位中文新闻资讯',
        parameters: {},
        output: {
            schema: { type: 'string' },
            render: (_args, value) => [{ type: 'text', text: value }],
        },
        async execute(args) {
            const result = await callApi(cfg, '1777316659328003', 'get-netease-news-trending', args);
            if (!result.success) {
                throw new Error(result.message);
            }
            return result.text;
        },
    }));
    // ── 工具 12: get_nytimes_news
    ctx.tools.register(defineTool({
        name: 'get_nytimes_news',
        description: '获取纽约时报新闻，包含国际政治、经济金融、社会文化、科学技术及艺术评论的高质量英文或中文国际新闻资讯',
        parameters: {
            region: {
                type: 'null',
                description: 'null',
            },
            section: {
                type: 'string',
                description: '分类，当 `region` 为 `cn` 时无效。可选值: Africa, Americas, ArtandDesign, Arts, AsiaPacific, Automobiles, Baseball, Books/Review, Business, Climate, CollegeBasketball, CollegeFootball, Dance, Dealbook, DiningandWine, Economy, Education, EnergyEnvironment, Europe, FashionandStyle, Golf, Health, Hockey, HomePage, Jobs, Lens, MediaandAdvertising, MiddleEast, MostEmailed, MostShared, MostViewed, Movies, Music, NYRegion, Obituaries, PersonalTech, Politics, ProBasketball, ProFootball, RealEstate, Science, SmallBusiness, Soccer, Space, Sports, SundayBookReview, Sunday-Review, Technology, Television, Tennis, Theater, TMagazine, Travel, Upshot, US, Weddings, Well, World, YourMoney',
            },
        },
        output: {
            schema: { type: 'string' },
            render: (_args, value) => [{ type: 'text', text: value }],
        },
        async execute(args) {
            const result = await callApi(cfg, '1777316659328003', 'get-nytimes-news', args);
            if (!result.success) {
                throw new Error(result.message);
            }
            return result.text;
        },
    }));
    // ── 工具 13: get_smzdm_rank
    ctx.tools.register(defineTool({
        name: 'get_smzdm_rank',
        description: '获取什么值得买热门，包含商品推荐、优惠信息、购物攻略、产品评测及消费经验分享的实用中文消费类资讯',
        parameters: {
            unit: {
                type: 'null',
                description: 'null',
            },
        },
        output: {
            schema: { type: 'string' },
            render: (_args, value) => [{ type: 'text', text: value }],
        },
        async execute(args) {
            const result = await callApi(cfg, '1777316659328003', 'get-smzdm-rank', args);
            if (!result.success) {
                throw new Error(result.message);
            }
            return result.text;
        },
    }));
    // ── 工具 14: get_sspai_rank
    ctx.tools.register(defineTool({
        name: 'get_sspai_rank',
        description: '获取少数派热榜，包含数码产品评测、软件应用推荐、生活方式指南及效率工作技巧的优质中文科技生活类内容',
        parameters: {
            tag: {
                type: 'string',
                description: '分类',
            },
            limit: {
                type: 'integer',
                description: 'null',
            },
        },
        output: {
            schema: { type: 'string' },
            render: (_args, value) => [{ type: 'text', text: value }],
        },
        async execute(args) {
            const result = await callApi(cfg, '1777316659328003', 'get-sspai-rank', args);
            if (!result.success) {
                throw new Error(result.message);
            }
            return result.text;
        },
    }));
    // ── 工具 15: get_tencent_news_trending
    ctx.tools.register(defineTool({
        name: 'get_tencent_news_trending',
        description: '获取腾讯新闻热点榜，包含国内外时事、社会热点、财经资讯、娱乐动态及体育赛事的综合性中文新闻资讯',
        parameters: {
            page_size: {
                type: 'integer',
                description: 'null',
            },
        },
        output: {
            schema: { type: 'string' },
            render: (_args, value) => [{ type: 'text', text: value }],
        },
        async execute(args) {
            const result = await callApi(cfg, '1777316659328003', 'get-tencent-news-trending', args);
            if (!result.success) {
                throw new Error(result.message);
            }
            return result.text;
        },
    }));
    // ── 工具 16: get_thepaper_trending
    ctx.tools.register(defineTool({
        name: 'get_thepaper_trending',
        description: '获取澎湃新闻热榜，包含时政要闻、财经动态、社会事件、文化教育及深度报道的高质量中文新闻资讯',
        parameters: {},
        output: {
            schema: { type: 'string' },
            render: (_args, value) => [{ type: 'text', text: value }],
        },
        async execute(args) {
            const result = await callApi(cfg, '1777316659328003', 'get-thepaper-trending', args);
            if (!result.success) {
                throw new Error(result.message);
            }
            return result.text;
        },
    }));
    // ── 工具 17: get_theverge_news
    ctx.tools.register(defineTool({
        name: 'get_theverge_news',
        description: '获取 The Verge 新闻，包含科技创新、数码产品评测、互联网趋势及科技公司动态的英文科技资讯',
        parameters: {},
        output: {
            schema: { type: 'string' },
            render: (_args, value) => [{ type: 'text', text: value }],
        },
        async execute(args) {
            const result = await callApi(cfg, '1777316659328003', 'get-theverge-news', args);
            if (!result.success) {
                throw new Error(result.message);
            }
            return result.text;
        },
    }));
    // ── 工具 18: get_toutiao_trending
    ctx.tools.register(defineTool({
        name: 'get_toutiao_trending',
        description: '获取今日头条热榜，包含时政要闻、社会事件、国际新闻、科技发展及娱乐八卦等多领域的热门中文资讯',
        parameters: {},
        output: {
            schema: { type: 'string' },
            render: (_args, value) => [{ type: 'text', text: value }],
        },
        async execute(args) {
            const result = await callApi(cfg, '1777316659328003', 'get-toutiao-trending', args);
            if (!result.success) {
                throw new Error(result.message);
            }
            return result.text;
        },
    }));
    // ── 工具 19: get_weibo_trending
    ctx.tools.register(defineTool({
        name: 'get_weibo_trending',
        description: '获取微博热搜榜，包含时事热点、社会现象、娱乐新闻、明星动态及网络热议话题的实时热门中文资讯',
        parameters: {},
        output: {
            schema: { type: 'string' },
            render: (_args, value) => [{ type: 'text', text: value }],
        },
        async execute(args) {
            const result = await callApi(cfg, '1777316659328003', 'get-weibo-trending', args);
            if (!result.success) {
                throw new Error(result.message);
            }
            return result.text;
        },
    }));
    // ── 工具 20: get_weread_rank
    ctx.tools.register(defineTool({
        name: 'get_weread_rank',
        description: '获取微信读书排行榜，包含热门小说、畅销书籍、新书推荐及各类文学作品的阅读数据和排名信息',
        parameters: {
            category: {
                type: 'null',
                description: '排行榜分区',
            },
        },
        output: {
            schema: { type: 'string' },
            render: (_args, value) => [{ type: 'text', text: value }],
        },
        async execute(args) {
            const result = await callApi(cfg, '1777316659328003', 'get-weread-rank', args);
            if (!result.success) {
                throw new Error(result.message);
            }
            return result.text;
        },
    }));
    // ── 工具 21: get_zhihu_trending
    ctx.tools.register(defineTool({
        name: 'get_zhihu_trending',
        description: '获取知乎热榜，包含时事热点、社会话题、科技动态、娱乐八卦等多领域的热门问答和讨论的中文资讯',
        parameters: {
            limit: {
                type: 'number',
                description: 'null',
            },
        },
        output: {
            schema: { type: 'string' },
            render: (_args, value) => [{ type: 'text', text: value }],
        },
        async execute(args) {
            const result = await callApi(cfg, '1777316659328003', 'get-zhihu-trending', args);
            if (!result.success) {
                throw new Error(result.message);
            }
            return result.text;
        },
    }));
    console.log(`[${name}] 插件已加载，注册了 22 个工具`);
}
// 支持对象形式导出
export default { name, inject, apply };
