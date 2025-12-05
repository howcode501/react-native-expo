export function formatRelativeTime(date: Date, t: (key: string) => string): string {
    const now = new Date();
    const diffMs = date && date instanceof Date ? now.getTime() - date.getTime() : 0;
    const diffSec = Math.floor(diffMs / 1000);
    const diffMin = Math.floor(diffSec / 60);
    const diffHour = Math.floor(diffMin / 60);
    const diffDay = Math.floor(diffHour / 24);
    const diffWeek = Math.floor(diffDay / 7);
    const diffMonth = Math.floor(diffDay / 30);
    const diffYear = Math.floor(diffDay / 365);

    if (diffMin < 1) return t("settings.post.justNow");
    if (diffMin < 60) return `${diffMin}${diffMin === 1 ? t("settings.post.minuteAgo") : t("settings.post.minutesAgo")}`;
    if (diffHour < 24) return `${diffHour}${diffHour === 1 ? t('settings.post.hourAgo') : t('settings.post.hoursAgo')}`;
    if (diffDay < 7) return `${diffDay}${diffDay === 1 ? t("settings.post.dayAgo") : t("settings.post.daysAgo")}`;
    if (diffWeek < 4) return `${diffWeek}${diffWeek === 1 ? t("settings.post.weekAgo") : t("settings.post.weeksAgo")}`;
    if (diffMonth < 12) return `${diffMonth}${diffMonth === 1 ? t("settings.post.monthAgo") : t("settings.post.monthsAgo")}`;

    return `${diffYear} ${diffYear === 1 ? t("settings.post.yearAgo") : t("settings.post.yearsAgo")}`;
}
