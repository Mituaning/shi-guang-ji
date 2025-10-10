/** @type {import('tailwindcss').Config} */
module.exports = {
    darkMode: ['class'],
    content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
  	extend: {
  		fontFamily: {
  			sans: [
  				'var(--font-inter)',
  				'system-ui',
  				'sans-serif'
  			]
  		},
		colors: {
			// 淡蓝白色主色系
			primary: {
				'50': '#f0f8ff',    // Alice Blue
				'100': '#e6f3ff',   // 浅蓝白
				'200': '#deeeff',   // 天空蓝白
				'300': '#b8dcfc',   // 淡天空蓝
				'400': '#87ceeb',   // Sky Blue
				'500': '#4a90e2',   // 主蓝色
				'600': '#3b82c4',   // 海洋蓝
				'700': '#2563eb',   // 深蓝
				'800': '#1e3a5f',   // 深蓝灰
				'900': '#172c45',   // 极深蓝灰
				DEFAULT: 'hsl(var(--primary))',
				foreground: 'hsl(var(--primary-foreground))'
			},
			// 蓝色系
			blue: {
				'50': '#f0f8ff',
				'100': '#e6f3ff',
				'200': '#deeeff',
				'300': '#87ceeb',
				'400': '#5ba0f2',
				'500': '#4a90e2',
				'600': '#3b82c4',
				'700': '#2563eb',
				'800': '#1e3a5f',
				'900': '#172c45',
			},
			// 天空蓝系
			sky: {
				'50': '#f5fafe',
				'100': '#e6f3ff',
				'200': '#deeeff',
				'300': '#87ceeb',
				'400': '#5ba0f2',
				'500': '#4a90e2',
				'600': '#3b82c4',
				'700': '#2e6ca5',
				'800': '#1e4d7e',
				'900': '#0f2f57',
			},
  			background: 'hsl(var(--background))',
  			foreground: 'hsl(var(--foreground))',
  			card: {
  				DEFAULT: 'hsl(var(--card))',
  				foreground: 'hsl(var(--card-foreground))'
  			},
  			popover: {
  				DEFAULT: 'hsl(var(--popover))',
  				foreground: 'hsl(var(--popover-foreground))'
  			},
  			secondary: {
  				DEFAULT: 'hsl(var(--secondary))',
  				foreground: 'hsl(var(--secondary-foreground))'
  			},
  			muted: {
  				DEFAULT: 'hsl(var(--muted))',
  				foreground: 'hsl(var(--muted-foreground))'
  			},
  			accent: {
  				DEFAULT: 'hsl(var(--accent))',
  				foreground: 'hsl(var(--accent-foreground))'
  			},
  			destructive: {
  				DEFAULT: 'hsl(var(--destructive))',
  				foreground: 'hsl(var(--destructive-foreground))'
  			},
  			border: 'hsl(var(--border))',
  			input: 'hsl(var(--input))',
  			ring: 'hsl(var(--ring))',
  			chart: {
  				'1': 'hsl(var(--chart-1))',
  				'2': 'hsl(var(--chart-2))',
  				'3': 'hsl(var(--chart-3))',
  				'4': 'hsl(var(--chart-4))',
  				'5': 'hsl(var(--chart-5))'
  			}
  		},
  		borderRadius: {
  			lg: 'var(--radius)',
  			md: 'calc(var(--radius) - 2px)',
  			sm: 'calc(var(--radius) - 4px)'
  		}
  	}
  },
  plugins: [require("tailwindcss-animate")],
}
