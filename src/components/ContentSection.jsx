import InteractiveText from './InteractiveText'
import { Group } from 'three'

export default function ContentSection({ title, items, position, titleColor = "#00ffff", itemColor = "#ffffff" }) {
    return (
        <group position={position}>
            <InteractiveText position={[0, items.length * 0.5 + 1, 0]} fontSize={1.2} color={titleColor}>
                {title}
            </InteractiveText>
            {items.map((item, index) => (
                <InteractiveText
                    key={index}
                    position={[0, (items.length - 1 - index) * 0.8 - (items.length * 0.4), 0]}
                    fontSize={0.4}
                    color={itemColor}
                >
                    {item}
                </InteractiveText>
            ))}
        </group>
    )
}
