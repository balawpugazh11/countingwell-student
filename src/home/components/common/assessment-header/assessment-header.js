import React from "react";
import { ImageConstants } from "../../../constants/constants";
import { getImageSource } from "../../../utility/image-source";
import './assessment-header.scss';
import SharedThemeCategory from "../../../../shared-storage/category-theme";

class AssessmentHeader extends React.Component {

    constructor(props) {

        super(props);
        this.state = {
            remainingTime: 0
        };



    }

    componentDidMount() {
        if (this.props.timer)
            this.timer()
    }

    // componentDidUpdate(prevProps) {
    //     if (prevProps.categoryThemeId != this.props.categoryThemeId) {
    //         setCategoryThemeStyles(this.props.categoryThemeId);
    //         this.forceUpdate();
    //     }
    // }

    // Removed setProgress as it is now handled via inline styles using props.

    componentWillUnmount() {
        this.clearIntervalCustom()
    }

    getTimeWithMinuteFormat(seconds) {

        let min = seconds >= 60 ? parseInt(seconds / 60) : 0
        let sec = seconds % 60;

        let time = '';

        if (min < 10)
            time += `0${min}`
        else
            time = min

        time += ':'

        if (sec < 10)
            time += `0${sec}`
        else
            time += sec

        return time
    }

    clearIntervalCustom = () => {
        if (this.timerInterval) {
            // BackgroundTimer.clearInterval(this.timerInterval);
            clearInterval(this.timerInterval);
        }
    }


    timer = () => {

        // this.timerInterval = BackgroundTimer.setInterval(() => {

        //     if (!this.state.remainingTime && this.props.time) {
        //         this.setState({ remainingTime: this.props.time })
        //     }
        //     if (this.state.remainingTime) {

        //         if (this.state.remainingTime - 1 == 0) {
        //             this.props.delegate && this.props.delegate.onTimerEnd && this.props.delegate.onTimerEnd()
        //             this.clearIntervalCustom()
        //         }
        //         this.props.delegate && this.props.delegate.setCurrentTime && this.props.delegate.setCurrentTime(this.state.remainingTime - 1)
        //         this.setState({ remainingTime: this.state.remainingTime - 1 })
        //     }

        // }, 1000);

        this.timerInterval = setInterval(() => {

            if (!this.state.remainingTime && this.props.time) {
                this.setState({ remainingTime: this.props.time })
            }
            if (this.state.remainingTime) {

                if (this.state.remainingTime - 1 == 0) {
                    this.props.delegate && this.props.delegate.onTimerEnd && this.props.delegate.onTimerEnd()
                    this.clearIntervalCustom()
                }
                this.props.delegate && this.props.delegate.setCurrentTime && this.props.delegate.setCurrentTime(this.state.remainingTime - 1)
                this.setState({ remainingTime: this.state.remainingTime - 1 })
            }

        }, 1000);
    }

    render() {

        this.theme = SharedThemeCategory.getThemeCategory(this.props.categoryThemeId)

        return (
            <div className={`assessment-header ${this.props.questionCount ? 'has-progress' : ''}`}
                style={{ backgroundColor: this.theme ? `${this.theme['themeColor']}` : '' }}>
                <div className="chapter-title">{this.props.title ? this.props.title : 'Chapter Name'}</div>
                {
                    this.props.timer ?
                        this.props.isFromPracticeCaseStudy ?
                            <></>
                            :
                            <div className="timer-container d-flex align-items-center">
                                <img className="timer-icon mr-2" src={getImageSource(ImageConstants.TIMER_ICON)} alt="timer" />
                                <span className="time-text">{this.getTimeWithMinuteFormat(this.state.remainingTime)}</span>
                            </div>
                        :
                        this.props.questionCount ?
                            <div className="progress-container d-flex align-items-center">
                                <div className="progress-bar-wrapper">
                                    <div className="progress-status" style={{ width: `${(this.props.currentQuestionNumber / this.props.totalQuestions) * 100}%`, height: '10px', borderRadius: '10px', background: '#04EC02' }}></div>
                                    <div className="circle-status" style={{ left: `calc(${(this.props.currentQuestionNumber / this.props.totalQuestions) * 100}% - 10px)` }}></div>
                                    <div className={`d-flex align-items-center justify-content-center question-number-text text-center ${this.props.totalQuestions >= 10 ? "incresed-width" : ""}`}
                                         style={{ left: `calc(${(this.props.currentQuestionNumber / this.props.totalQuestions) * 100}% - ${this.props.totalQuestions >= 10 ? 23 : 19}px)` }}>
                                        {this.props.currentQuestionNumber}/{this.props.totalQuestions}
                                    </div>
                                    <div className="arrow-for-question-number" style={{ left: `calc(${(this.props.currentQuestionNumber / this.props.totalQuestions) * 100}% - 10px)` }}></div>
                                </div>
                            </div> :
                            <></>
                }

            </div>
        )
    }

}

export default AssessmentHeader;