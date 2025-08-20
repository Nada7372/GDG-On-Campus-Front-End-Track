
const $ = s => document.querySelector(s);
const $$ = s => document.querySelectorAll(s);
const LS_KEY = 'tweets_v2';
const BOOKMARKS_KEY = 'bookmarks_v2';
const LISTS_KEY = 'lists_v2';
const SETTINGS_KEY = 'settings_v2';
const NOTIFICATIONS_KEY = 'notifications_v2';

const sessionUser = {
    name: 'The louts',
    handle: '@loutsxa2',
    avatar: 'https://images.unsplash.com/photo-1527980965255-d3b416303d12?q=80&w=200',
    verified: true,
    followers: 1234,
    following: 567,
    bio: 'Building the future of social media 🚀',
    location: 'San Francisco, CA',
    website: 'https://thewebfix.com',
    joinDate: 'March 2020'
};

const uid = () => Math.random().toString(36).slice(2) + Date.now().toString(36);
const nowISO = () => new Date().toISOString();

function save(key, data) { localStorage.setItem(key, JSON.stringify(data)); }
function load(key, defaultValue = []) { return JSON.parse(localStorage.getItem(key) || JSON.stringify(defaultValue)); }

let tweets = load(LS_KEY);
let bookmarks = load(BOOKMARKS_KEY);
let lists = load(LISTS_KEY, [
    { id: uid(), name: 'Tech News', description: 'Latest technology updates', members: 45, tweets: [] },
    { id: uid(), name: 'Design Inspiration', description: 'UI/UX and design content', members: 23, tweets: [] }
]);
let settings = load(SETTINGS_KEY, {
    darkMode: true,
    notifications: true,
    autoplay: false,
    dataUsage: 'normal',
    privacy: 'public'
});
let notifications = load(NOTIFICATIONS_KEY);

if (tweets.length === 0) {
    tweets = [
        {
            id: uid(),
            name: 'Noura',
            handle: '@noura_dev',
            avatar: 'https://i.pinimg.com/736x/f2/d9/bb/f2d9bb98eb1cb24412dd2d97e419fbbc.jpg',
            text: 'Hello Twitter Clone! 🚀 This is amazing work!',
            date: nowISO(),
            likes: 15,
            liked: false,
            retweets: 3,
            comments: [{ name: 'Alex', text: 'Totally agree! Great job 👏' }],
            following: true,
            verified: false,
            media: [],
            poll: null,
            bookmarked: false
        },
        {
            id: uid(),
            name: 'Tech Insider',
            handle: '@techinsider',
            avatar: 'https://i.pinimg.com/736x/c3/24/59/c32459e3d3d32494a95a4abfdcfc1aff.jpg',
            text: 'Breaking: New AI breakthrough announced! The future is here 🤖',
            date: nowISO(),
            likes: 89,
            liked: false,
            retweets: 23,
            comments: [],
            following: true,
            verified: true,
            media: [],
            poll: null,
            bookmarked: false
        },
        {
            id: uid(),
            name: 'Design Pro',
            handle: '@designpro',
            avatar: 'https://i.pinimg.com/736x/ba/d0/84/bad08440327ce117ab363b297ad92047.jpg',
            text: 'What do you think about the new design trends for 2024?',
            date: nowISO(),
            likes: 34,
            liked: false,
            retweets: 8,
            comments: [],
            following: false,
            verified: false,
            media: [],
            poll: {
                question: 'What do you think about the new design trends for 2024?',
                options: [{ text: 'Love them!', votes: 45 }, { text: 'Not my style', votes: 12 }, { text: 'Need to see more', votes: 23 }],
                totalVotes: 80,
                voted: false,
                endsAt: new Date(Date.now() + 86400000).toISOString()
            },
            bookmarked: false
        }
    ];
}

let activeTab = 'foryou';
let currentSection = 'home';
let uploadedImage = null; 

const trendingTopics = [
    { category: 'Technology', topic: '#AI', posts: '125K' },
    { category: 'Sports', topic: '#WorldCup', posts: '89K' },
    { category: 'Entertainment', topic: '#Netflix', posts: '67K' },
    { category: 'Business', topic: '#Startup', posts: '45K' },
    { category: 'Gaming', topic: '#PlayStation', posts: '34K' }
];

const whoToFollowSuggestions = [
    { name: 'Elon Musk', handle: '@elonmusk', avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?q=80&w=200', verified: true },
    { name: 'Bill Gates', handle: '@billgates', avatar: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?q=80&w=200', verified: true },
    { name: 'Oprah Winfrey', handle: '@oprah', avatar: 'https://images.unsplash.com/photo-1551836022-deb4988cc6c0?q=80&w=200', verified: true }
];

const liveSpaces = [
    { title: 'Tech Talk Tuesday', hosts: '@techguru, @codinglife', listeners: 234, live: true },
    { title: 'Design Critique', hosts: '@designmaster', listeners: 89, live: true },
    { title: 'Startup Stories', hosts: '@entrepreneur', listeners: 156, live: true }
];

const directMessages = [
    { name: 'Sarah Johnson', handle: '@sarahj', avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?q=80&w=200', preview: 'Hey! How are you doing?', time: '2m', unread: true },
    { name: 'Mike Chen', handle: '@mikechen', avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=200', preview: 'Thanks for the retweet!', time: '1h', unread: false },
    { name: 'Design Team', handle: '@designteam', avatar: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?q=80&w=200', preview: 'New mockups are ready', time: '3h', unread: true }
];

const feedEl = $('#feed');
const input = $('#composerInput');
const tweetBtn = $('#tweetBtn');
const charCount = $('#charCount');

function updateComposerUI() {
    const textLength = input.value.trim().length;
    charCount.textContent = `${textLength}/280`;
    tweetBtn.disabled = textLength === 0 && !uploadedImage; 
}

function addNotification(type, message, tweetId = null) {
    const notification = {
        id: uid(),
        type,
        message,
        tweetId,
        date: nowISO(),
        read: false
    };
    notifications.unshift(notification);
    save(NOTIFICATIONS_KEY, notifications);
}

function timeAgo(iso) {
    const d = (Date.now() - new Date(iso)) / 1000;
    if (d < 60) return Math.floor(d) + 's';
    if (d < 3600) return Math.floor(d / 60) + 'm';
    if (d < 86400) return Math.floor(d / 3600) + 'h';
    return new Date(iso).toLocaleDateString();
}

function formatNumber(num) {
    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
    return num.toString();
}

function renderPoll(poll) {
    if (!poll) return '';
    const totalVotes = poll.totalVotes || 0;
    return `
        <div class="poll-results">
            ${poll.options.map((option, index) => {
                const percentage = totalVotes > 0 ? (option.votes / totalVotes * 100) : 0;
                return `
                    <div class="poll-option ${poll.voted ? 'voted' : ''}" data-option="${index}">
                        <div class="poll-result-text">${option.text} ${poll.voted ? percentage.toFixed(1) + '%' : ''}</div>
                        ${poll.voted ? `<div class="poll-result-bar"><div class="poll-result-fill" style="width:${percentage}%"></div></div>` : ''}
                    </div>
                `;
            }).join('')}
            <div class="poll-result-text">${formatNumber(totalVotes)} votes • ${timeAgo(poll.endsAt)} left</div>
        </div>
    `;
}

function renderMedia(media) {
    if (!media || media.length === 0) return '';
    const gridClass = media.length === 1 ? '' : media.length === 2 ? 'grid-2' : media.length === 3 ? 'grid-3' : 'grid-4';
    return `
        <div class="media-preview">
            <div class="media-grid ${gridClass}">
                ${media.map(item => `
                    <div class="media-item">
                        ${item.type === 'image' ? `<img src="${item.url}" alt="Media">` :
                          item.type === 'video' ? `<video src="${item.url}" controls></video>` :
                          `<div>Unsupported media type</div>`}
                    </div>
                `).join('')}
            </div>
        </div>
    `;
}

function tweetHTML(t) {
    const verifiedBadge = t.verified ? '<i class="fa-solid fa-circle-check verification-badge"></i>' : '';
    return `
        <article class="tweet" data-id="${t.id}">
            <img class="avatar" src="${t.avatar}"/>
            <div>
                <div class="meta">
                    <span class="name">${t.name} ${verifiedBadge}</span>
                    <span class="handle">${t.handle}</span>
                    <span>·</span>
                    <time>${timeAgo(t.date)}</time>
                </div>
                <div class="text">${t.text}</div>
                ${renderMedia(t.media)}
                ${renderPoll(t.poll)}
                ${t.quoteTweet ? `<div class="quote-tweet">${tweetHTML(t.quoteTweet)}</div>` : ''}
                <div class="actions">
                    <span class="action" data-type="comment">
                        <i class="fa-regular fa-comment"></i>${t.comments?.length || 0}
                    </span>
                    <span class="action ${t.retweeted ? 'active' : ''}" data-type="retweet">
                        <i class="fa-solid fa-retweet"></i>${t.retweets || 0}
                    </span>
                    <span class="action ${t.liked ? 'active' : ''}" data-type="like">
                        <i class="fa-regular fa-heart"></i>${t.likes || 0}
                    </span>
                    <span class="action ${t.bookmarked ? 'active' : ''} bookmark-btn" data-type="bookmark">
                        <i class="fa-regular fa-bookmark"></i>
                    </span>
                    <span class="action" data-type="share">
                        <i class="fa-solid fa-arrow-up-from-bracket"></i>
                    </span>
                    ${t.handle === sessionUser.handle ? `<span class="action" data-type="delete"><i class="fa-regular fa-trash-can"></i></span>` : ''}
                </div>
                <div class="comments">
                    ${(t.comments || []).map(c => `<div class="comment"><strong>${c.name}</strong> ${c.text}</div>`).join('')}
                    <form class="comment-form" data-id="${t.id}">
                        <input placeholder="Write a comment..."/>
                        <button>Reply</button>
                    </form>
                </div>
            </div>
        </article>
    `;
}

function renderTrending() {
    const trendingHTML = trendingTopics.map(item => `
        <div class="trending-item">
            <div class="trending-category">${item.category} · Trending</div>
            <div class="trending-topic">${item.topic}</div>
            <div class="trending-posts">${item.posts} Tweets</div>
        </div>
    `).join('');
    
    if ($('#sidebarTrending')) $('#sidebarTrending').innerHTML = trendingHTML;
    if ($('#trendingList')) $('#trendingList').innerHTML = trendingHTML;
}

function renderWhoToFollow() {
    const followHTML = whoToFollowSuggestions.map(user => `
        <div class="follow-item">
            <img class="follow-avatar" src="${user.avatar}" alt="${user.name}">
            <div class="follow-info">
                <div class="follow-name">${user.name} ${user.verified ? '<i class="fa-solid fa-circle-check verification-badge"></i>' : ''}</div>
                <div class="follow-handle">${user.handle}</div>
            </div>
            <button class="follow-btn">Follow</button>
        </div>
    `).join('');
    
    if ($('#whoToFollow')) $('#whoToFollow').innerHTML = followHTML;
}

function renderSpaces() {
    const spacesHTML = liveSpaces.map(space => `
        <div class="space-item">
            <div class="space-indicator"></div>
            <div class="space-info">
                <div class="space-title">${space.title}</div>
                <div class="space-hosts">${space.hosts}</div>
                <div class="space-listeners">${formatNumber(space.listeners)} listening</div>
            </div>
        </div>
    `).join('');
    
    if ($('#sidebarSpaces')) $('#sidebarSpaces').innerHTML = spacesHTML;
    if ($('#spacesList')) $('#spacesList').innerHTML = spacesHTML;
}

function renderDirectMessages() {
    const dmHTML = directMessages.map(dm => `
        <div class="dm-item">
            <img class="dm-avatar" src="${dm.avatar}" alt="${dm.name}">
            <div class="dm-info">
                <div class="dm-name">${dm.name}</div>
                <div class="dm-preview">${dm.preview}</div>
            </div>
            <div>
                <div class="dm-time">${dm.time}</div>
                ${dm.unread ? '<div class="unread-indicator"></div>' : ''}
            </div>
        </div>
    `).join('');
    
    if ($('#dmList')) $('#dmList').innerHTML = dmHTML;
}

function renderLists() {
    const listsHTML = lists.map(list => `
        <div class="list-item">
            <div class="list-icon"><i class="fa-solid fa-list"></i></div>
            <div class="list-info">
                <div class="list-name">${list.name}</div>
                <div class="list-description">${list.description} style="matgin:30px"</div>
                <div class="list-members">${list.members} members</div>
            </div>
        </div>
    `).join('');
    
    if ($('#userLists')) $('#userLists').innerHTML = listsHTML;
}

function renderAnalytics() {
    const analyticsHTML = `
        <div class="analytics-item">
            <div class="analytics-label">Tweet impressions</div>
            <div class="analytics-value">12.5K</div>
        </div>
        <div class="analytics-item">
            <div class="analytics-label">Profile visits</div>
            <div class="analytics-value">1.2K</div>
        </div>
        <div class="analytics-item">
            <div class="analytics-label">Mentions</div>
            <div class="analytics-value">89</div>
        </div>
        <div class="analytics-item">
            <div class="analytics-label">Followers gained</div>
            <div class="analytics-value">+23</div>
        </div>
    `;
    
    if ($('#analyticsData')) $('#analyticsData').innerHTML = analyticsHTML;
}

function renderSettings() {
    const settingsHTML = `
        <div class="settings-section">
            <div class="settings-title">Display</div>
            <div class="setting-item">
                <div>
                    <div class="setting-label">Dark mode</div>
                    <div class="setting-description">Use dark theme</div>
                </div>
                <div class="toggle-switch ${settings.darkMode ? 'active' : ''}" data-setting="darkMode">
                    <div class="toggle-slider"></div>
                </div>
            </div>
        </div>
        <div class="settings-section">
            <div class="settings-title">Notifications</div>
            <div class="setting-item">
                <div>
                    <div class="setting-label">Push notifications</div>
                    <div class="setting-description">Receive notifications on this device</div>
                </div>
                <div class="toggle-switch ${settings.notifications ? 'active' : ''}" data-setting="notifications">
                    <div class="toggle-slider"></div>
                </div>
            </div>
        </div>
        <div class="settings-section">
            <div class="settings-title">Privacy</div>
            <div class="setting-item">
                <div>
                    <div class="setting-label">Autoplay videos</div>
                    <div class="setting-description">Videos start playing automatically</div>
                </div>
                <div class="toggle-switch ${settings.autoplay ? 'active' : ''}" data-setting="autoplay">
                    <div class="toggle-slider"></div>
                </div>
            </div>
        </div>
    `;
    
    if ($('#settingsContent')) $('#settingsContent').innerHTML = settingsHTML;
}

function renderNotifications() {
    const notificationsHTML = (notifications || []).map(notif => `
        <div class="tweet ${notif.read ? '' : 'unread'}" data-id="${notif.id}">
            <div class="notification-content">
                <i class="fa-solid fa-heart" style="color: #f91880;"></i>
                <span>${notif.message}</span>
                <time>${timeAgo(notif.date)}</time>
            </div>
        </div>
    `).join('');
    
    if ($('#notificationsList')) $('#notificationsList').innerHTML = notificationsHTML;
}

function renderBookmarks() {
    const bookmarkedTweets = tweets.filter(t => bookmarks.includes(t.id));
    const bookmarksHTML = bookmarkedTweets.map(tweetHTML).join('');
    if ($('#bookmarksList')) $('#bookmarksList').innerHTML = bookmarksHTML;
}

function render() {
    const list = (activeTab === 'following') ? tweets.filter(t => t.following || t.handle === sessionUser.handle) : tweets;
    feedEl.innerHTML = list.map(tweetHTML).join('');
}

function switchSection(sectionName) {
    $$('.section').forEach(s => s.style.display = 'none');
    $$('.nav-item a').forEach(a => a.classList.remove('active'));
    
    $(`#${sectionName}Section`).style.display = 'block';
    $(`[data-section="${sectionName}"]`).classList.add('active');
    
    currentSection = sectionName;
    
    switch (sectionName) {
        case 'bookmarks': renderBookmarks(); break;
        case 'notifications': renderNotifications(); break;
        case 'analytics': renderAnalytics(); break;
        case 'settings': renderSettings(); break;
        case 'lists': renderLists(); break;
    }
}

input.addEventListener('input', updateComposerUI);

tweetBtn.addEventListener('click', () => {
    const text = input.value.trim();
    if (!text && !uploadedImage) return;

    const newT = {
        id: uid(),
        name: sessionUser.name,
        handle: sessionUser.handle,
        avatar: sessionUser.avatar,
        text,
        date: nowISO(),
        likes: 0,
        liked: false,
        retweets: 0,
        comments: [],
        following: true,
        verified: sessionUser.verified,
        media: uploadedImage ? [{ type: 'image', url: uploadedImage }] : [],
        poll: null,
        bookmarked: false
    };

    tweets.unshift(newT);
    save(LS_KEY, tweets);
    input.value = '';
    uploadedImage = null;
    $('#imagePreview').style.display = 'none';
    $('#previewImage').src = '';
    updateComposerUI();
    render();
});

feedEl.addEventListener('click', e => {
    const a = e.target.closest('.action');
    if (!a) return;
    
    const type = a.dataset.type;
    const art = e.target.closest('.tweet');
    const id = art.dataset.id;
    const t = tweets.find(x => x.id === id);
    
    if (type === 'like') {
        t.liked = !t.liked;
        t.likes += (t.liked ? 1 : -1);
        if (t.liked && t.handle !== sessionUser.handle) {
            addNotification('like', `${sessionUser.name} liked your tweet`, t.id);
        }
    } else if (type === 'retweet') {
        const retweetId = uid();
        tweets.unshift({
            ...t,
            id: retweetId,
            name: sessionUser.name,
            handle: sessionUser.handle,
            avatar: sessionUser.avatar,
            date: nowISO(),
            liked: false,
            likes: 0,
            comments: [],
            isRetweet: true,
            originalTweet: t
        });
        t.retweets = (t.retweets || 0) + 1;
        if (t.handle !== sessionUser.handle) {
            addNotification('retweet', `${sessionUser.name} retweeted your tweet`, t.id);
        }
    } else if (type === 'bookmark') {
        t.bookmarked = !t.bookmarked;
        if (t.bookmarked) {
            if (!bookmarks.includes(t.id)) bookmarks.push(t.id);
        } else {
            bookmarks = bookmarks.filter(bid => bid !== t.id);
        }
        save(BOOKMARKS_KEY, bookmarks);
    } else if (type === 'delete') {
        tweets = tweets.filter(x => x.id !== id);
    }
    
    save(LS_KEY, tweets);
    render();
});

feedEl.addEventListener('submit', e => {
    e.preventDefault();
    const form = e.target.closest('.comment-form');
    if (!form) return;
    const input = form.querySelector('input');
    const text = input.value.trim();
    if (!text) return; 
    const id = form.dataset.id;
    const t = tweets.find(x => x.id === id);
    if (t) {
        t.comments.push({ name: sessionUser.name, text });
        if (t.handle !== sessionUser.handle) {
            addNotification('comment', `${sessionUser.name} commented on your tweet`, t.id);
        }
        save(LS_KEY, tweets);
        input.value = '';
        render();
    }
});

$$('.nav-item a').forEach(link => {
    link.addEventListener('click', e => {
        e.preventDefault();
        const section = link.dataset.section;
        if (section) switchSection(section);
    });
});

$$('.tab').forEach(b => b.addEventListener('click', () => {
    activeTab = b.dataset.tab;
    $$('.tab').forEach(x => x.classList.remove('active'));
    b.classList.add('active');
    render();
}));

$('#pollBtn').addEventListener('click', () => {
    const pollCreator = $('#pollCreator');
    pollCreator.style.display = pollCreator.style.display === 'none' ? 'block' : 'none';
});

$('#pollCreator').addEventListener('click', e => {
    if (e.target.classList.contains('close-poll-creator')) {
        $('#pollCreator').style.display = 'none';
    }
});

$('#imageBtn').addEventListener('click', () => {
    $('#imageInput').click();
});

$('#imageInput').addEventListener('change', e => {
    const file = e.target.files[0];
    if (file && file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = event => {
            uploadedImage = event.target.result;
            $('#imagePreview').style.display = 'block';
            $('#previewImage').src = uploadedImage;
            updateComposerUI();
        };
        reader.readAsDataURL(file);
    }
});

$('#searchInput').addEventListener('input', e => {
    const query = e.target.value.trim().toLowerCase();
    const filteredTweets = tweets.filter(t => 
        t.text.toLowerCase().includes(query) || 
        t.name.toLowerCase().includes(query) || 
        t.handle.toLowerCase().includes(query)
    );
    feedEl.innerHTML = filteredTweets.map(tweetHTML).join('');
});

$('#notificationsList').addEventListener('click', e => {
    const notificationEl = e.target.closest('.tweet');
    if (notificationEl && e.target.closest('.notification-content')) {
        const notifId = notificationEl.dataset.id;
        const notification = notifications.find(n => n.id === notifId);
        if (notification) {
            notification.read = true;
            save(NOTIFICATIONS_KEY, notifications);
            renderNotifications();
        }
    }
});

document.addEventListener('click', e => {
    if (e.target.closest('.toggle-switch')) {
        const toggle = e.target.closest('.toggle-switch');
        const setting = toggle.dataset.setting;
        settings[setting] = !settings[setting];
        toggle.classList.toggle('active');
        save(SETTINGS_KEY, settings);
    }
});

document.addEventListener('DOMContentLoaded', () => {
    updateComposerUI();
    renderTrending();
    renderWhoToFollow();
    renderSpaces();
    renderDirectMessages();
    renderLists();
    renderAnalytics();
    renderSettings();
    renderNotifications();
    render();
});
