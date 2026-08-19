module.exports = {
    // ============ BOT CONFIGURATION ============
    PREFIX: '/',
    
    // Nomor admin utama (bisa lebih dari 1)
    ADMIN_NUMBERS: [
        '6282381374172', // Ganti dengan nomor admin utama
        '6282381374172'  // Tambahkan nomor admin lain jika perlu
    ],
    
    // ============ FEATURE TOGGLES ============
    ANTI_LINK: true,        // Aktifkan anti-link (default)
    ANTI_SPAM: true,        // Aktifkan anti-spam (default)
    WELCOME_ENABLED: true,  // Aktifkan welcome message (default)
    
    // ============ MESSAGES ============
    WELCOME_MESSAGE: '👋 Selamat datang di grup, {mention}!',
    GOODBYE_MESSAGE: '👋 Selamat tinggal, {mention}! Semoga sukses selalu!',
    ANTI_LINK_MESSAGE: '🚫 @{mention} dilarang mengirim link!',
    ANTI_SPAM_MESSAGE: '🚫 @{mention} terdeteksi spam! Pesan dihapus.',
    
    // ============ ANTI-SPAM SETTINGS ============
    SPAM_LIMIT: 5,          // Jumlah pesan maksimal dalam interval
    SPAM_INTERVAL: 10000,   // Interval dalam milidetik (10 detik)
    
    // ============ LOGGING ============
    LOG_LEVEL: 'info',      // silent, error, warn, info, debug
    LOG_FILE: './logs/bot.log'
};
