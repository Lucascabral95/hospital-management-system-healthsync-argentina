class TextUtils {

  static getInitials(fullName: string): string {
    if (!fullName?.trim()) return '';

    const parts = fullName.trim().split(/\s+/);
    const first = parts[0]?.[0] ?? '';
    const last = parts.length > 1 ? parts[parts.length - 1][0] : '';

    return (first + last).toUpperCase();
  }
}

export default TextUtils;
