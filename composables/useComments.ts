export const useComments = () => {
  const create = async (payload: { articleId: number; content: string }) => {
    return $fetch<{ commentId: number }>('/api/comments', {
      method: 'POST',
      body: payload
    })
  }

  const remove = async (id: number) => {
    return $fetch<{ success: boolean }>(`/api/comments/${id}`, {
      method: 'DELETE'
    })
  }

  return { create, remove }
}
