import React from "react";
import './matching.scss';
import CommonUtils from "../../../../utility/common-utilities";
import QuestionTitle from "../question-title/question-title";
import QuestionImage from "../../cw-question-image/cw-question-image";
import { getImageSource, getThemeImageSource } from "../../../../utility/image-source";
import { ImageConstants } from "../../../../constants/constants";
import SharedThemeCategory from "../../../../../shared-storage/category-theme";
import AssessmentFooter from "../../assessment-footer/assessment-footer";
import { Constants } from "../../../../constants/constants";
import Parser from "../../content-parser/content-parser";
import CWImageV2 from "../../cw-image-2/cw-image-2";
import SummarySoultions from "../../summary-solution/summary-solution";
import SharedStaticText from "../../../../../shared-storage/static-text-store";
import DotPagination from "../../dot-pagination/dot-pagination";
import ReactTooltip from "react-tooltip";

class Matching extends React.Component {
    state = {
        dropIndex: -1,
        draggedIndex: -1,
        options: [],
        occupiedDropZone: [],
        droppedItemsIndex: [],
        dragabbleItemsScroll: true,
        selectedItem: null,
        pan: { x: 0, y: 0 },
        scrollViewHeight: 0,
        activateResponder: false,
        touchMessage: null,
        sourceX: null,
        sourceY: null,
        sourcePreviewVisible: false,
        showSolution: true,
        reload: true,
        showOptions: false,
        showCorrectAnswer: false,
        status: ""
    }

    constructor(props) {
        super(props);
        this.options = this.props.content.content.options;
        this.suffledOptions = CommonUtils.shuffleArray(JSON.parse(JSON.stringify(this.props.content.content.options)));
        this.hashedOriginalOptions = {};
        this.hashedSuffleOptions = {};
        this.props.content.content.options.forEach((item, index) => { this.hashedOriginalOptions[item.id] = index });
        this.suffledOptions.forEach((item, index) => { this.hashedSuffleOptions[item.id] = index });
        this.parser = new Parser();
        this.staticText = SharedStaticText.getStaticText('multiStepQuestion');
        this.answerTickCount = 0;
    }

    componentDidMount() {
        if (this.props.isReadOnly) {
            this.setState({ status: `${this.props.userAnswerStatus ? "CORRECT" : "IN_CORRECT"}` });
        } else {
            this.setState({ content: this.props.content });
            this.startTimerforAnswer();
        }
    }

    startTimerforAnswer() {
        if (this.timerIntervalId) clearInterval(this.timerIntervalId);
        this.timerIntervalId = setInterval(() => {
            this.answerTickCount += 1;
        }, 1000);
    }

    componentWillUnmount() {
        if (this.timerIntervalId) clearInterval(this.timerIntervalId);
    }

    getContentUsingContentType(option, type) {
        if (!option) return null;
        let styles = { p: { fontSize: '1.25rem', fontFamily: "Mont", fontWeight: "500" } };
        if (option[type].contentType === Constants.CONTENT_TYPE_TEXT) {
            return this.parser.parseWithStyles(`${option[type].content}`, { p: styles.p, 'cw-math': styles.p });
        } else if (option[type].contentType === Constants.CONTENT_TYPE_IMAGE) {
            return <CWImageV2 uri={option[type].content}></CWImageV2>;
        }
    }

    setSelectedAnswer(draggedIndex, dropIndex, dragSuffleIndex) {
        let occupiedDropZone = [...this.state.occupiedDropZone];
        let droppedItemsIndex = [...this.state.droppedItemsIndex];

        occupiedDropZone[dropIndex] = { index: draggedIndex, item: this.options[draggedIndex] };
        droppedItemsIndex.push(dragSuffleIndex);

        this.setState({
            occupiedDropZone,
            droppedItemsIndex,
            dragabbleItemsScroll: true
        });

        this.validateAndDelegate(occupiedDropZone);
        this.dragInfo = null;
        this.dragOverInfo = { index: -1 };
    }

    onDroppedItemRemove = (itemIndex, dropIndex, optionId) => {
        let occupiedDropZone = [...this.state.occupiedDropZone];
        let droppedItemsIndex = [...this.state.droppedItemsIndex];

        occupiedDropZone[dropIndex] = null;
        droppedItemsIndex = droppedItemsIndex.filter((item) => item !== this.hashedSuffleOptions[optionId]);

        this.setState({ occupiedDropZone, droppedItemsIndex });
        this.validateAndDelegate(occupiedDropZone);
    }

    validateAndDelegate(occupiedDropZone) {
        let total = occupiedDropZone.filter(item => item).length;
        if (this.props.content.content.options.length === total) {
            this.isValid = true;
            if (this.props.delegate && this.props.delegate.enableNavigation) {
                this.props.delegate.enableNavigation();
            }
        } else {
            this.isValid = false;
            if (this.props.delegate && this.props.delegate.disableNavigation) {
                this.props.delegate.disableNavigation();
            }
        }
    }

    getAnswer = () => {
        if (this.timerIntervalId) clearInterval(this.timerIntervalId);
        if (this.isValid) {
            let payload = this.options.map((option, i) => ({
                id: option.id,
                selected: [{ id: this.state.occupiedDropZone[i].item.id }]
            }));
            return { payload, timeTakenToAnswer: this.answerTickCount };
        }
        return null;
    }

    reset = () => {
        this.setState({ occupiedDropZone: [], droppedItemsIndex: [] });
    }

    onDragStart = (event, dragInfo, type) => {
        if (event.type === 'touchstart') {
            event.preventDefault();
            this.setState({ sourcePreviewVisible: true });
        }
        this.dragType = type;
        this.dragInfo = dragInfo;
    };

    onDragOver = (event, dragOverInfo, type) => {
        event.preventDefault();
        if (event.type === 'touchmove') {
            const targetElement = document.elementFromPoint(event.changedTouches[0].clientX, event.changedTouches[0].clientY);
            let index = parseInt(targetElement?.getAttribute('data-index'));
            this.dragOverInfo = { index: isNaN(index) ? -1 : index };
            this.setState({ sourceX: event.touches[0].clientX, sourceY: event.touches[0].clientY });
        } else if (this.dragType === type) {
            this.dragOverInfo = dragOverInfo;
        }
    };

    dropItem = (event) => {
        event.preventDefault();
        this.setState({ sourcePreviewVisible: false });
        if (this.dragType === "ANSWER" && this.dragInfo && this.dragOverInfo.index !== -1) {
            this.setSelectedAnswer(this.hashedOriginalOptions[this.dragInfo.item.id], this.dragOverInfo.index, this.dragInfo.index);
        }
    }

    toggleOptions = () => this.setState({ showOptions: !this.state.showOptions });
    toggleViewAnswer = () => this.setState({ showCorrectAnswer: !this.state.showCorrectAnswer, showSolution: false });
    toggleViewSolution = () => this.setState({ showSolution: !this.state.showSolution, showCorrectAnswer: false });

    getOptionItem(index, option) {
        if (this.state.droppedItemsIndex.includes(index)) return null;
        let dragItemBorder = this.theme?.secondaryColors?.dragItemBorder;
        let bgColor = this.theme?.secondaryColors?.chapterCardColor;

        return (
            <div className="answer-card cursor-pointer" 
                key={option.id}
                style={{ border: `2px solid ${dragItemBorder}`, backgroundColor: bgColor }}
                onDragStart={e => this.onDragStart(e, { index, item: option }, "ANSWER")}
                onTouchStart={e => this.onDragStart(e, { index, item: option }, "ANSWER")}
                onTouchMove={e => this.onDragOver(e, { index, item: option }, "")}
                onTouchEnd={this.dropItem}
                draggable={true}
            >
                <div className="drag-handle mb-2">
                    <img className="drag-image" src={getThemeImageSource(ImageConstants.DRAG_ICON, this.props.categoryThemeId)} alt="drag" />
                </div>
                <div className="answer-content">
                    {this.getContentUsingContentType(option, 'answer')}
                </div>
            </div>
        );
    }

    renderReadOnlyItem(option) {
        return (
            <div className="readonly-item">
                {this.getContentUsingContentType(option, 'answer')}
            </div>
        );
    }

    getReadonlyView(content) {
        let dragItemBorder = this.theme?.secondaryColors?.dragItemBorder;
        return (
            <div className="matching-question-type-read-only">
                <div className="status-banner mb-4">
                    {this.props.userAnswerStatus ? (
                        <div className="correct-answer-bg d-flex align-items-center">
                            <img className="image-size" src={getImageSource(ImageConstants.WHITE_TICK_ICON_NEW)} alt="correct" />
                            <span className="ml-2 name-header-correct">Correct</span>
                        </div>
                    ) : (
                        <div className="incorrect-answer-bg d-flex align-items-center">
                            <img className="image-size" src={getImageSource(ImageConstants.WHITE_CROSS_ICON)} alt="incorrect" />
                            <span className="ml-2 name-header">Incorrect</span>
                        </div>
                    )}
                </div>

                <QuestionTitle 
                    title={content.content.title}
                    queNo={this.props.quesNo}
                    categoryThemeId={this.props.categoryThemeId}
                    isReadOnly={true}
                    showOptions={this.state.showOptions}
                    toggleOptions={this.toggleOptions}
                />
                
                <QuestionImage images={content.content.images} categoryThemeId={this.props.categoryThemeId} />

                <div className="solution-tabs mt-4">
                    <div className="d-flex tabs-header">
                        <button className={`tab-btn ${this.state.showSolution ? 'active' : ''}`} onClick={this.toggleViewSolution}>Solution</button>
                        {!this.props.userAnswerStatus && (
                            <button className={`tab-btn ml-2 ${this.state.showCorrectAnswer ? 'active' : ''}`} onClick={this.toggleViewAnswer}>Correct Answer</button>
                        )}
                    </div>
                    
                    <div className="tab-content mt-3">
                        {this.state.showSolution && (
                            <SummarySoultions solutionSteps={content.content.solutionSteps} categoryId={this.props.categoryThemeId} />
                        )}
                        {this.state.showCorrectAnswer && (
                            <div className="matching-question-container">
                                <div className="question-option-wrapper">
                                    {this.options.map((option, index) => (
                                        <div className="matching-question" key={option.id}>
                                            <div className="question-card" style={{ borderColor: dragItemBorder }}>
                                                {this.getContentUsingContentType(option, 'question')}
                                            </div>
                                            <div className="arrow-container">
                                                <img className="arrow-image" src={getImageSource(ImageConstants.ARROW)} alt="arrow" />
                                            </div>
                                            <div className="question-card" style={{ borderColor: dragItemBorder }}>
                                                {this.renderReadOnlyItem(option)}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
                <AssessmentFooter {...this.props} />
            </div>
        );
    }

    render() {
        if (this.props.isReadOnly) return this.getReadonlyView(this.state.content || this.props.content);

        let content = this.state.content;
        if (!content) return null;

        this.theme = SharedThemeCategory.getThemeCategory(this.props.categoryThemeId);
        let dragItemBorder = this.theme?.secondaryColors?.dragItemBorder;
        let bgColor = this.theme?.secondaryColors?.chapterCardColor;
        const { sourceX, sourceY, sourcePreviewVisible } = this.state;

        return (
            <div className="matching-question-type">
                {sourcePreviewVisible && (
                    <div className="source-preview" style={{ 
                        border: `2px solid ${dragItemBorder}`, 
                        backgroundColor: bgColor,
                        left: sourceX + 20, 
                        top: sourceY - 20 
                    }}>
                        {this.getContentUsingContentType(this.dragInfo?.item, 'answer')}
                    </div>
                )}

                <QuestionTitle 
                    title={content.content.title}
                    queNo={this.props.quesNo}
                    categoryThemeId={this.props.categoryThemeId}
                    delegate={this.props.delegate}
                />

                <QuestionImage images={content.content.images} categoryThemeId={this.props.categoryThemeId} />

                <div className="answer-pool mt-4">
                    {this.suffledOptions.map((option, index) => this.getOptionItem(index, option))}
                </div>

                <div className="matching-grid-container mt-4">
                    <div className="question-option-wrapper">
                        {this.options.map((option, index) => (
                            <div className="matching-question" key={option.id}>
                                <div className="question-card" style={{ borderColor: dragItemBorder }}>
                                    {this.getContentUsingContentType(option, 'question')}
                                </div>
                                <div className="arrow-container">
                                    <img className="arrow-image" src={getImageSource(ImageConstants.ARROW)} alt="arrow" />
                                </div>
                                <div className={`question-card droppable-zone ${!this.state.occupiedDropZone[index] ? 'dashed' : ''}`}
                                    data-index={index}
                                    onDragOver={e => this.onDragOver(e, { index, item: option }, "ANSWER")}
                                    onDrop={this.dropItem}
                                    style={{ borderColor: this.state.occupiedDropZone[index] ? dragItemBorder : '' }}
                                >
                                    {this.state.occupiedDropZone[index] ? (
                                        <div className="dropped-item">
                                            <button className="remove-btn" onClick={() => this.onDroppedItemRemove(null, index, option.id)}>×</button>
                                            {this.getContentUsingContentType(this.state.occupiedDropZone[index].item, 'answer')}
                                        </div>
                                    ) : null}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                <AssessmentFooter {...this.props} />
                <ReactTooltip effect="solid" />
            </div>
        );
    }
}

export default Matching;
