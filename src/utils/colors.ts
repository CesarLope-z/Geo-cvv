const palette = ['#52d6d9', '#9c7cf4', '#63d391', '#f47f6b', '#4da4ff', '#e2b96f', '#d96ccc']

export const nextColor = (index: number) => palette[index % palette.length]
