import React from 'react'

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode
}

export default function Card({ children, className = '', ...props }: CardProps) {
  return (
    <div
      className={`
        bg-card-bg
        border border-card-border
        rounded-xl
        shadow-lg
        p-8
        animate-fade-in
        ${className}
      `}
      {...props}
    >
      {children}
    </div>
  )
}
