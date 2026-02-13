import { useMemo, useState, useRef, useCallback, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

// All company content data with dummy detail text
const sections = [
    {
        id: 'changes',
        title: '올 해 변화하는 것',
        items: [
            {
                text: '조직개편',
                detail: '2026년 상반기 중 조직 구조를 재편하여 더 효율적인 팀 운영을 목표로 합니다. 각 팀의 역할과 책임을 명확히 하고, 프로젝트 단위의 유연한 협업 체계를 도입합니다.',
            },
            {
                text: '역량강화\n세미나',
                detail: '분기별 외부 전문가 초청 세미나와 내부 스터디 그룹을 운영합니다. AI, 디자인 시스템, 프로젝트 관리 등 다양한 주제를 다룹니다.',
            },
            {
                text: '성과급\n비정기 지급',
                detail: '기존 연말 일괄 지급 방식에서 프로젝트 완료 시점에 맞춰 비정기적으로 성과급을 지급하는 방식으로 변경됩니다.',
            },
            {
                text: '리프레시\n휴가 확대',
                detail: '만 3년 근속자 리프레시 휴가가 기존 3일에서 10일로 대폭 확대됩니다. 충분한 재충전 시간을 통해 더 나은 퍼포먼스를 기대합니다.',
            },
            {
                text: '새로운\n학생 인턴',
                detail: '설 이후부터 새로운 학생 인턴이 합류합니다. 온보딩 프로세스를 통해 빠르게 팀에 적응할 수 있도록 지원합니다.',
            },
            {
                text: '장비 교체',
                detail: '인텔 맥을 모두 3월까지 아이맥 M4로 변경 예정입니다. 더 빠른 성능과 효율적인 작업 환경을 제공합니다.',
            },
        ],
    },
    {
        id: 'maintained',
        title: '유지되는 것',
        items: [
            {
                text: '도쿄 워크샵 여행',
                detail: '4월 18일 ~ 4월 21일 (3박 4일) 도쿄 워크샵이 올해도 진행됩니다. 팀 빌딩과 영감을 얻는 소중한 시간입니다.',
            },
            {
                text: '분기별\n인스퍼 트립',
                detail: '분기마다 진행되는 인스퍼레이션 트립으로 새로운 곳에서 창의적인 에너지를 충전합니다.',
            },
            {
                text: '연말 클로징',
                detail: '12월 28일, 29일, 30일은 회사에서 연차를 제공하며, 31일만 개인 연차를 소진하면 됩니다.',
            },
        ],
    },
    {
        id: 'positions',
        title: '직급안내',
        items: [
            {
                text: '주니어',
                detail: '1년 이상 3년 미만 경력. 기본 업무 역량을 쌓고 팀 내에서 성장하는 단계입니다.',
                type: 'subHeader',
            },
            {
                text: '미드',
                detail: '1~3년 경력, 평가 70점 이상. 독립적인 업무 수행이 가능하며, 주니어 멘토링을 시작합니다.',
                type: 'subHeader',
            },
            {
                text: '시니어',
                detail: '3~5년 경력, 평가 70점 이상. 프로젝트 리드 역할을 수행하며 팀의 핵심 인력입니다.',
                type: 'subHeader',
            },
            {
                text: '리드',
                detail: '3~5년 경력, 평가 70점 이상. 기술적 의사결정을 주도하고 팀의 방향성을 제시합니다.',
                type: 'subHeader',
            },
            {
                text: '매니저',
                detail: '5년 이상, 평가 70점 이상. 팀 전체를 관리하며 전략적 의사결정에 참여합니다.',
                type: 'subHeader',
            },
        ],
    },
    {
        id: 'benefits',
        title: '자기계발비',
        items: [
            {
                text: '주니어\n미드',
                detail: '월 7만원 (연 84만원) 지원. 도서, 온라인 강의, 컨퍼런스 참가비 등에 사용 가능합니다.',
                type: 'subHeader',
            },
            {
                text: '시니어\n리드',
                detail: '월 12.5만원 (연 150만원) 지원. 해외 컨퍼런스, 전문 자격증 취득 등도 포함됩니다.',
                type: 'subHeader',
            },
            {
                text: '매니저\n이상',
                detail: '월 15만원 (연 180만원) 지원. MBA, 리더십 프로그램 등 경영 관련 교육도 지원합니다.',
                type: 'subHeader',
            },
        ],
    },
    {
        id: 'leave',
        title: '휴가 규정',
        items: [
            {
                text: '출산전후\n휴가',
                detail: '90일간의 출산전후휴가가 보장됩니다. 출산 예정일 전후로 유연하게 사용 가능합니다.',
            },
            {
                text: '배우자\n출산휴가',
                detail: '유급 10일의 배우자 출산휴가를 제공합니다. 출산일로부터 90일 이내 사용 가능합니다.',
            },
            {
                text: '육아휴직',
                detail: '1년~1년 반까지 육아휴직을 사용할 수 있습니다. 복직 후 동일 직급 보장됩니다.',
            },
            {
                text: '생리휴가',
                detail: '월 1일 생리휴가를 사용할 수 있습니다.',
            },
            {
                text: '난임치료\n휴가',
                detail: '연 3일의 난임치료 휴가를 제공합니다.',
            },
            {
                text: '병가',
                detail: '연 최대 1개월까지 병가를 사용할 수 있습니다. 진단서 제출이 필요합니다.',
            },
        ],
    },
    {
        id: 'support',
        title: '경조사 지원',
        items: [
            {
                text: '본인 결혼',
                detail: '경조금 50만원과 화환을 지원합니다. 경조휴가 5일이 부여됩니다.',
            },
            {
                text: '자녀 결혼',
                detail: '경조금 30만원과 화환을 지원합니다. 경조휴가 1일이 부여됩니다.',
            },
            {
                text: '본인/배우자 사망',
                detail: '경조금 100만원과 조화를 지원합니다. 경조휴가 5일이 부여됩니다.',
            },
            {
                text: '부모/자녀 사망',
                detail: '경조금 50만원과 조화를 지원합니다. 경조휴가 5일이 부여됩니다.',
            },
            {
                text: '경조화환',
                detail: '10만원 상당의 화환 또는 조화를 경조사 시 제공합니다.',
            },
        ],
    },
]

// Calculate positions for circular layout
function getCirclePositions(count, containerSize) {
    const positions = []
    const centerX = containerSize / 2
    const centerY = containerSize / 2

    if (count <= 0) return positions

    const rings = []
    if (count <= 6) {
        rings.push({ count: count, radius: containerSize * 0.384 })
    } else if (count <= 12) {
        const innerCount = Math.min(6, Math.ceil(count / 2))
        const outerCount = count - innerCount
        rings.push({ count: innerCount, radius: containerSize * 0.30 })
        rings.push({ count: outerCount, radius: containerSize * 0.504 })
    } else {
        const innerCount = 6
        const midCount = Math.min(8, count - 6)
        const outerCount = count - innerCount - midCount
        rings.push({ count: innerCount, radius: containerSize * 0.264 })
        rings.push({ count: midCount, radius: containerSize * 0.42 })
        if (outerCount > 0) {
            rings.push({ count: outerCount, radius: containerSize * 0.552 })
        }
    }

    let itemIndex = 0
    rings.forEach(ring => {
        for (let i = 0; i < ring.count; i++) {
            const angle = (i / ring.count) * Math.PI * 2 - Math.PI / 2
            positions.push({
                x: centerX + Math.cos(angle) * ring.radius - 85,
                y: centerY + Math.sin(angle) * ring.radius - 85,
                delay: itemIndex * 0.06,
            })
            itemIndex++
        }
    })

    return positions
}

const CONTAINER_SIZE = 1200

export default function HtmlOverlay({ activePlanet, onClose }) {
    const [selectedItem, setSelectedItem] = useState(null)
    const [panelPos, setPanelPos] = useState({ top: 0, left: 0 })
    const itemRefs = useRef([])

    const visibleSection = useMemo(() => {
        if (!activePlanet) return null
        return sections.find(s => s.id === activePlanet)
    }, [activePlanet])

    const positions = useMemo(() => {
        if (!visibleSection) return []
        return getCirclePositions(visibleSection.items.length, CONTAINER_SIZE)
    }, [visibleSection])

    // Reset selected item when planet changes
    useEffect(() => {
        setSelectedItem(null)
    }, [activePlanet])

    const handleItemClick = useCallback((index, e) => {
        if (selectedItem === index) {
            setSelectedItem(null)
            return
        }
        setSelectedItem(index)

        // Get the bounding rect of the clicked element
        const el = e.currentTarget
        if (el) {
            const rect = el.getBoundingClientRect()
            const panelWidth = 380
            const panelHeight = 200
            let top = rect.bottom + 8
            let left = rect.right - 20

            // Boundary check: keep on screen
            if (left + panelWidth > window.innerWidth) {
                left = window.innerWidth - panelWidth - 16
            }
            if (left < 16) left = 16
            if (top + panelHeight > window.innerHeight - 80) {
                top = rect.top - panelHeight - 8
            }
            if (top < 16) top = 16

            setPanelPos({ top, left })
        }
    }, [selectedItem])

    return (
        <AnimatePresence>
            {visibleSection && (
                <div className="overlay" key={visibleSection.id}>
                    {/* Top-left title */}
                    <motion.div
                        className="planet-title"
                        initial={{ x: -40, opacity: 0 }}
                        animate={{ x: 0, opacity: 1 }}
                        exit={{ x: -40, opacity: 0 }}
                        transition={{ duration: 0.5, ease: 'easeOut' }}
                    >
                        <h2>{visibleSection.title}</h2>
                        <button className="planet-title-close" onClick={onClose}>✕</button>
                    </motion.div>

                    {/* Circular infographic — 200% larger */}
                    <motion.div
                        className="infographic-container"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0, scale: 0.8 }}
                        transition={{ duration: 0.4 }}
                    >
                        {visibleSection.items.map((item, i) => (
                            <motion.div
                                key={i}
                                ref={(el) => (itemRefs.current[i] = el)}
                                className={`infographic-item ${item.type === 'subHeader' ? 'sub-header' : ''} ${selectedItem === i ? 'selected' : ''}`}
                                style={{
                                    left: positions[i]?.x ?? 0,
                                    top: positions[i]?.y ?? 0,
                                }}
                                initial={{ scale: 0, opacity: 0 }}
                                animate={{ scale: 1, opacity: 1 }}
                                exit={{ scale: 0, opacity: 0 }}
                                transition={{
                                    delay: positions[i]?.delay ?? 0,
                                    duration: 0.4,
                                    ease: 'backOut',
                                }}
                                onClick={(e) => handleItemClick(i, e)}
                            >
                                <span>{item.text}</span>
                            </motion.div>
                        ))}
                    </motion.div>

                    {/* Detail panel */}
                    <AnimatePresence>
                        {selectedItem !== null && visibleSection.items[selectedItem] && (
                            <motion.div
                                className="detail-panel"
                                key={`detail-${selectedItem}`}
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.95 }}
                                transition={{ duration: 0.25, ease: 'easeOut' }}
                            >
                                <div className="detail-panel-header">
                                    {visibleSection.items[selectedItem].text}
                                </div>
                                <div className="detail-panel-body">
                                    {visibleSection.items[selectedItem].detail}
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            )}
        </AnimatePresence>
    )
}
