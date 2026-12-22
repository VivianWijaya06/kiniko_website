export function checkSupabase<T>(
    result: { data: T; error: { message: string } | null },
): T {
    if (result.error) throw result.error
    return result.data
}