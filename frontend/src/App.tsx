import { useEffect, useState } from 'react'
import './App.css'

type StudySession = {
    id: number
    durationSeconds: number
}
function App() {
    const [seconds, setSeconds] = useState(0)
    const [isRunning, setIsRunning] = useState(false)
    const [lastSession, setLastSession] = useState(0)
    const [sessions, setSessions] = useState<StudySession[]>([])
    const [companionMessage, setCompanionMessage] = useState('')
    const [isPopping, setIsPopping] = useState(false)
    const [errorMessage, setErrorMessage] = useState('')


    useEffect(() => {
        if (isRunning) {
            const interval  = setInterval(() => {

                if(localStorage.getItem("studyStartTime") != null) {
                    const time = Number(localStorage.getItem("studyStartTime"))
                    const elapsedTime = Math.floor((Date.now() - time) / 1000);
                    if(elapsedTime > MAX_SESSION_SECONDS){
                        setIsRunning(false)
                        setSeconds(0)
                        localStorage.removeItem("studyStartTime")

                    }
                    else{
                        setSeconds(elapsedTime)

                    }

                }

                },1000)


                return () => clearInterval(interval)
        }
    }, [isRunning]) //dependency array (run whenever isRunning changes)


    useEffect(() => {
        if(localStorage.getItem("studyStartTime") != null){
            const time = Number(localStorage.getItem("studyStartTime"))
            const elapsedTime = Math.floor((Date.now() - time)/1000);

            if(elapsedTime > MAX_SESSION_SECONDS){
                localStorage.removeItem("studyStartTime")
            } else {
                setSeconds(elapsedTime)
                setIsRunning(true)
            }


        }

    }, [])


    useEffect(() => {
        fetch('http://localhost:8080/api/sessions')
            .then(response => {
                if (!response.ok) {
                    throw new Error('Failed to load sessions')
                }
                return response.json()
            })
            .then(data => setSessions(data))
            .catch(() => {
                setErrorMessage('Unable to load study sessions.')
            })
    }, [])

    const minutes = Math.floor(seconds / 60)
    const remainingSeconds = seconds % 60
    const totalStudyTime = sessions.reduce((total, session) => {
        return total + session.durationSeconds
    }, 0)
    const totalMinutes = Math.floor(totalStudyTime/60)
    const actualXP = Math.floor(totalStudyTime/60)
    const totalXP = actualXP
    const MAX_SESSION_SECONDS = 4 * 60 * 60



    const companionImages: Record<string, string> = {
        Egg: '/companions/egg.png',
        Baby: '/companions/baby.png',
        Medium: '/companions/medium.png',
        Adult: '/companions/adult.png'
    }

    const companionPopImages: Record<string, string> = {
        Egg: '/companions/eggpop.png',
        Baby: '/companions/babypop.png',
        Medium: '/companions/medpop.png',
        Adult: '/companions/adultpop.png'
    }

    const eggMessages = [
        "Crack! It can feel your focus!",
        'Crack open a book, and crack open the shell!',
        'Your studying is like a lullaby!'
    ]

    const babyMessages = [
        'We got dis! :3',
        "U can do it! cheering for u!",
        "(✿◠‿◠)"
        ]
    const medMessages = [
        "You're doing so well!",
        "Don't forget to take breaks!",
        'One more session!'
    ]
    const adultMessages = [
        "It always seems impossible until it's done.",
        'The secret of getting ahead is getting started.',
        'It does not matter how slowly you go as long as you do not stop.'
    ]

    let growthStage = 'Egg'
    if (totalXP >= 1500) {
        growthStage ='Adult'
    } else if (totalXP >= 300) {
        growthStage = 'Medium'
    } else if (totalXP >= 60) {
        growthStage = 'Baby'
    }

    let nextEvolutionXp: number | null = 60
    let currentStageXP: number = 0

    if (growthStage === 'Baby'){
        currentStageXP = 60
        nextEvolutionXp = 300
    }
    else if (growthStage === 'Medium'){
        currentStageXP = 300
        nextEvolutionXp = 1500
    }
    else if (growthStage === 'Adult') {
        currentStageXP = 1500
        nextEvolutionXp = null
    }

    let progress: number = 0

    if (nextEvolutionXp != null) {
        progress = ((totalXP-currentStageXP)/(nextEvolutionXp-currentStageXP))*100
    }
    else{
        progress = 100
    }


    const handleCompanionClick = () => {
        let messages = eggMessages
        setIsPopping(true)
        switch (growthStage) {
            case 'Baby':
                messages = babyMessages
                break
            case 'Medium':
                messages = medMessages
                break
            case 'Adult':
                messages = adultMessages
                break
        }
        const randomIndex = Math.floor(Math.random() * messages.length)
        setCompanionMessage(messages[randomIndex])
    }


    const handleTimer = () => {
        if (isRunning) {
            const startTime = Number(localStorage.getItem("studyStartTime"))
            const duration = Math.floor((Date.now() - startTime) / 1000)

            setIsRunning(false)
            localStorage.removeItem("studyStartTime")

            if(duration < 5 || duration > MAX_SESSION_SECONDS){
                setSeconds(0)
            }
            else {
                const session = {
                    durationSeconds: duration
                }

                fetch('http://localhost:8080/api/sessions', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(session)
                })
                    .then(response => {
                        if (!response.ok) {
                            throw new Error('Failed to save session')
                        }
                        return response.json()
                    })
                    .then(savedSession => {
                        setSessions(sessions => [...sessions, savedSession])
                        setLastSession(duration)
                        setErrorMessage('')
                    })
                    .catch(() => {
                        setErrorMessage('Unable to save study session.')
                    })

                setSeconds(0)
            }
        }
        else{
            setIsRunning(true)
            const startTime = Date.now()
            localStorage.setItem("studyStartTime", String(startTime))

        }
    }

    return (
        <>
            <h1>Study-Companion</h1>
            <p>Growth Stage: {growthStage}</p>
            <div className="progress-bar">
                <div
                    className="progress-fill"
                    style={{ width: `${progress}%` }}
                />
                <span className="progress-text">
                     {growthStage === 'Adult' ? 'MAX' : `${Math.round(progress)}%`}
                </span>
            </div>
            <button
                onClick={handleCompanionClick}
                onAnimationEnd={() => setIsPopping(false)}
                className={`companion-button ${isPopping ? 'companion-pop' : ''}`}
                aria-label="Talk to companion"
            >
                <img
                    src={isPopping
                        ? companionPopImages[growthStage]
                        : companionImages[growthStage]}
                    alt={`${growthStage} companion`}
                />
            </button>
            <p>{companionMessage}</p>
            <p>{String(minutes).padStart(2,'0')}:
                {String(remainingSeconds).padStart(2,'0')}
            </p>
            <button onClick={handleTimer}>
                {isRunning? 'Stop' : 'Start'}
            </button>
            {errorMessage && (
                <p style={{ color: 'red' }}>{errorMessage}</p>
            )}
            <p>Total XP: {totalXP}</p>
            <p>Last Session: {lastSession} seconds</p>
            <p>Total Study Time: {totalMinutes} minutes</p>
            <h2>Recent Sessions</h2>
            {sessions.map((session) => (
                <p key={session.id}>
                    {session.durationSeconds} seconds
                </p>
            ))}
        </>
    )
}

export default App
