export const logAsExpertMode = async (password: string): Promise<boolean> => {
    const storedPassword = '123'
    return password === storedPassword
}
