export const getCodeFromResponse = responseData => {
  if (!responseData || typeof responseData !== 'object') return null
  if (responseData.code) return responseData.code
  if (responseData.data && typeof responseData.data === 'object' && responseData.data.code)
    return responseData.data.code
  return null
}
