import { CMS_DOCUMENT_KEYS } from "@/constants/cms"
import { useDocumentSections } from "@/hooks/cms/useDocumentSections"
import { useDocuments } from "@/hooks/cms/useDocuments"

export const useHomeSection = (sectionKey: string) => {
  const documentsQuery = useDocuments()

  const homeDocument = documentsQuery.data?.find(
    (document) => document.key === CMS_DOCUMENT_KEYS.HOME
  )

  const sectionsQuery = useDocumentSections(homeDocument?.id)
  const section = sectionsQuery.data?.find(
    (candidate) => candidate.key === sectionKey
  )
  const isLoading =
    documentsQuery.isLoading ||
    (!!homeDocument && sectionsQuery.isLoading)
  const isError = documentsQuery.isError || sectionsQuery.isError

  return {
    section,
    isLoading,
    isError,
    isMissing: !isLoading && !isError && !section,
    error: documentsQuery.error || sectionsQuery.error,
  }
}
