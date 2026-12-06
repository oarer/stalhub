'use client'

import dynamic from 'next/dynamic'
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter'
import { atomDark } from 'react-syntax-highlighter/dist/esm/styles/prism'

const MermaidDiagram = dynamic(
	() => import('./mermaid-diagram').then((m) => m.MermaidDiagram),
	{ ssr: false }
)

interface CodeBlockProps {
	children: React.ReactNode
	className?: string
}

export function CodeBlock({ children, className }: CodeBlockProps) {
	const language = className?.replace(/language-/, '') || ''
	if (language === 'mermaid') {
		return <MermaidDiagram chart={String(children).trim()} />
	}
	return (
		<SyntaxHighlighter
			customStyle={{
				borderRadius: '0.5rem',
				padding: '1rem',
				fontSize: '0.875rem',
				overflowX: 'auto',
				background: 'var(--background-code)',
				borderColor: 'var(--border-code)',
				borderWidth: '2px',
				backdropFilter: 'blur(var(--blur-xs))',
			}}
			language={language}
			style={atomDark}
			wrapLines
		>
			{String(children)}
		</SyntaxHighlighter>
	)
}
