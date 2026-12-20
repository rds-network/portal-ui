import { ActionIcon, Box, Flex, Image, Text } from "@mantine/core"
import { IconChevronLeft, IconChevronRight } from "@tabler/icons-react"
import React, { useState } from "react"
import type { VotingImageDto } from "src/shared/api/VotingApiService"
import classes from "./ImageCarousel.module.scss"

type Props = {
    images: VotingImageDto[]
    alt: string
}

export const ImageCarousel: React.FC<Props> = ({ images, alt }) => {
    const [index, setIndex] = useState(0)
    if (!images.length) {
        return (
            <Box className={classes.empty}>
                <Text size="sm" c="dimmed">
                    —
                </Text>
            </Box>
        )
    }
    const safeIndex = ((index % images.length) + images.length) % images.length
    const current = images[safeIndex]

    return (
        <Box className={classes.root}>
            <Image src={current.link} alt={alt} className={classes.image} fit="contain" />
            {images.length > 1 && (
                <>
                    <ActionIcon
                        className={classes.prev}
                        variant="filled"
                        color="dark"
                        radius="xl"
                        size="sm"
                        onClick={(e) => {
                            e.stopPropagation()
                            setIndex((i) => i - 1)
                        }}
                        aria-label="prev"
                    >
                        <IconChevronLeft size={16} />
                    </ActionIcon>
                    <ActionIcon
                        className={classes.next}
                        variant="filled"
                        color="dark"
                        radius="xl"
                        size="sm"
                        onClick={(e) => {
                            e.stopPropagation()
                            setIndex((i) => i + 1)
                        }}
                        aria-label="next"
                    >
                        <IconChevronRight size={16} />
                    </ActionIcon>
                    <Flex className={classes.dots} gap={4} justify="center">
                        {images.map((img, i) => (
                            <button
                                key={img.id}
                                type="button"
                                className={i === safeIndex ? classes.dotActive : classes.dot}
                                onClick={(e) => {
                                    e.stopPropagation()
                                    setIndex(i)
                                }}
                                aria-label={`image ${i + 1}`}
                            />
                        ))}
                    </Flex>
                    <Text className={classes.counter} size="xs">
                        {safeIndex + 1}/{images.length}
                    </Text>
                </>
            )}
        </Box>
    )
}
