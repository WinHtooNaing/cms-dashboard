import api from "@/lib/axios"

interface ApiResponse<T> {
  success: boolean
  data: T
}

export interface SiteSettingsSection {
  key: string
  type: string
  position: number
  content: {
    alt?: string
  }
  imageUrl: string | null
  items: unknown[]
}

interface SiteSettingsResponse {
  key: string
  title: string
  sections: SiteSettingsSection[]
}

export interface SiteLogo {
  imageUrl: string | null
  alt: string
}

export const getSiteLogo = async (): Promise<SiteLogo | null> => {
  const response = await api.get<ApiResponse<SiteSettingsResponse>>(
    "/cms/pages/site-settings"
  )

  console.log("SITE SETTINGS API RESPONSE:", response.data)

  const sections = response.data.data.sections

  console.log("AVAILABLE SECTIONS:", sections)

  const headerSection = sections.find(
    (section) => section.key === "header"
  )

  console.log("HEADER SECTION:", headerSection)

  if (!headerSection) {
    console.error("HEADER SECTION NOT FOUND")
    return null
  }

  console.log("HEADER IMAGE URL:", headerSection.imageUrl)

  return {
    imageUrl: headerSection.imageUrl,
    alt: headerSection.content.alt ?? "Company Logo",
  }
}