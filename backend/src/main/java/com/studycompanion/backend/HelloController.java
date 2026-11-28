package com.studycompanion.backend;

import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import java.util.List;

@CrossOrigin(origins = "http://localhost:5173")
@RestController
public class HelloController {
    private static final int MIN_SESSION_SECONDS = 5;
    private static final int MAX_SESSION_SECONDS = 4 * 60 * 60;

    private final StudySessionRepository studySessionRepository;

    public HelloController(StudySessionRepository studySessionRepository){
        this.studySessionRepository = studySessionRepository;
    }

    @GetMapping("/api/hello")
    public String hello() {
        return "Hello from Study-Companion!";
    }

    @PostMapping("/api/sessions")
    public StudySession createSession(@RequestBody StudySession session) {
        int duration = session.getDurationSeconds();

        if (duration < MIN_SESSION_SECONDS || duration > MAX_SESSION_SECONDS) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid session duration"
            );
        }

        session.setId(null);
        return studySessionRepository.save(session);
    }

    @GetMapping("/api/sessions")
    public List<StudySession> getSessions() {
        return studySessionRepository.findAll();
    }
}