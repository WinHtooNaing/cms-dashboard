import type { LucideIcon } from "lucide-react"
import { PageHeader } from "@/components/common/PageHeader"

type AboutPageHeaderProps = {
  icon: LucideIcon
  title: string
  description: string
}

const AboutPageHeader = ({
  icon,
  title,
  description,
}: AboutPageHeaderProps) => {
  return (
    <PageHeader
      eyebrow="Content Management"
      icon={icon}
      title={title}
      description={description}
    />
  )
}

export default AboutPageHeader
