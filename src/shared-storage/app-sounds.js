export default class SharedAppSounds {

    static appSounds = {

        correctAnswer: "correct_answer.mp3",
        inCorrectAnswer: "incorrect_answer.mp3",
        chapterCompleted:'chapter_completed.mp3',
        nodeCleared:'elo_cleared.mp3',
        levelCleared:'level_cleared.mp3',
        conceptCleared:'concept_cleared.mp3',
        failureAudio:'failure_audio.mp3'

    }

    static getAppSounds() {
        return this.appSounds;
    }

}