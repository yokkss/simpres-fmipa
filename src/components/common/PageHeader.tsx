import { ReactNode } from "react"

export interface PageHeaderProps {
  eyebrow?: string
  title: string
  description: string
  action?: ReactNode
}

export const PageHeader = ({
  eyebrow,
  title,
  description,
  action,
}: PageHeaderProps) => (
  <div className="page-heading">
    <div>
      {eyebrow && <span className="eyebrow">{eyebrow}</span>}
      <h1>{title}</h1>
      <p>{description}</p>
    </div>
    {action}
  </div>
)

export default PageHeader
