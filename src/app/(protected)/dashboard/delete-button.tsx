import React, { useState } from 'react'
import { toast } from 'sonner'
import { Button } from '~/components/ui/button'
import { DeleteConfirmationModal } from '~/components/ui/delete-confirmation-modal'
import useProject from '~/hooks/use-project'
import useRefetch from '~/hooks/use-refetch'
import { api } from '~/trpc/react'

const DeleteButton = () => {
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false)
    const deleteProject = api.project.deleteProject.useMutation()
    const { project, projectId } = useProject()
    const refetch = useRefetch()

    const handleDelete = () => {
        deleteProject.mutate({ projectId: projectId! }, {
            onSuccess: () => {
                toast.success("Project deleted successfully")
                refetch()
                setIsDeleteModalOpen(false)
            },
            onError: () => {
                toast.error("Failed to delete project")
            }
        })
    }

    return (
        <>
            <Button 
                disabled={deleteProject.isPending} 
                size={'sm'} 
                variant={'destructive'} 
                onClick={() => setIsDeleteModalOpen(true)}
                className="bg-red-600 hover:bg-red-700 dark:bg-red-600 dark:hover:bg-red-700"
            >
                Delete
            </Button>

            <DeleteConfirmationModal
                isOpen={isDeleteModalOpen}
                onClose={() => setIsDeleteModalOpen(false)}
                onConfirm={handleDelete}
                title="Delete Project"
                description={`Are you sure you want to delete the project "${project?.name}"? This action cannot be undone.`}
                confirmText="Delete Project"
                itemName={project?.name || ''}
                isLoading={deleteProject.isPending}
            />
        </>
    )
}

export default DeleteButton