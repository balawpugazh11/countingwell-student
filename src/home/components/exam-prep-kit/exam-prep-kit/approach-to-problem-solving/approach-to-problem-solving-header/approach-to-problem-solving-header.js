import React, { Component } from 'react';
import './approach-to-problem-solving-header.scss';
import { View, Text, Image, TouchableOpacity } from 'react-native';
import { getImageSource, getThemeImageSource } from '../../../../utility/image-source';
import { ImageConstants } from '../../../../config/constants';
import { Styles, setCategoryThemeStyles } from "./approach-to-problem-solving-header-css"
import sharedThemecategory from '../../../../shared-storage/category-theme'


export default class ApproachToProblemSolvingHeader extends Component {
    constructor(props) {
        super(props);
    }


    onClickPdf = () => {
        this.props.delegate && this.props.delegate.onClickPdf && this.props.delegate.onClickPdf();
    }

    onClickLateralMenu = () => {
        this.props.delegate && this.props.delegate.onClickLateralMenu && this.props.delegate.onClickLateralMenu();
    }

    closePopup = () => {
        this.props.delegate && this.props.delegate.goBack && this.props.delegate.goBack();
    }

    render() {

        this.theme = sharedThemecategory.getThemeCategory(this.props.categoryId);

        setCategoryThemeStyles(this.props.categoryId);

        return (
            <View style={[Styles.headerContainerWrapper, this.props.isScrolled ? Styles.containerShadowEffect : Styles.containerBorderEffect]}>

                <Image source={getThemeImageSource(ImageConstants.LEARNING_CONTENT_HEADER, this.props.categoryId)} resizeMode="stretch" style={Styles.headerContainerImage} />

                <View style={Styles.headerContainer}>
                    {
                        this.props.isScrolled ?
                            <View style={Styles.titleContainer}>
                            </View>
                            : <></>
                    }
                    <View style={Styles.actionContainer}>


                        <View style={Styles.actionContainerItems}>
                            <TouchableOpacity onPress={this.closePopup} hitSlop={Styles.hitSlop}>
                                <View style={Styles.back}>
                                    <Image source={getImageSource(ImageConstants.TABLE_ICON)} resizeMode='contain' />
                                </View>
                            </TouchableOpacity>
                        </View>
{/* 
                        <View style={Styles.actionContainerItems}>
                            <TouchableOpacity onPress={this.onClickPdf} hitSlop={Styles.hitSlop}>
                                <View style={Styles.back}>
                                    <Image source={getImageSource(ImageConstants.PDF)} resizeMode='contain' />
                                </View>
                            </TouchableOpacity>
                        </View>
 */}
                        <View style={Styles.actionContainerItems}>
                            <TouchableOpacity onPress={this.onClickLateralMenu} hitSlop={Styles.hitSlop}>
                                <View style={Styles.back}>
                                    <Image source={getImageSource(ImageConstants.NAV_LATERAL_MENU)} resizeMode='contain' />
                                </View>
                            </TouchableOpacity>
                        </View>

                        <View style={Styles.actionContainerItems}>
                            <TouchableOpacity onPress={this.closePopup} hitSlop={Styles.hitSlop}>
                                <View style={Styles.headerTouchPadding}>
                                    <Image source={getImageSource(ImageConstants.CLOSE_LEARNING_POPUP)} resizeMode='contain' />
                                </View>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
                {
                    !this.props.isScrolled ?
                        <View style={Styles.titleContainerDefault}>

                            <View style={Styles.container}>
                                <View style={Styles.left}>
                                    <Image source={getImageSource(ImageConstants.APPROACH_TO_PROBLEM_SOLVING)} style={Styles.headerIcon} resizeMode={'contain'}></Image>
                                </View>

                                <View style={Styles.middle}>
                                    <View style={!this.props.isChapterIntro ? Styles.mainTitleDefault : {}}>
                                        <Text style={Styles.titleTextDefault}>Approach to problem solving</Text>
                                    </View>
                                    <View style={Styles.subTitleDefault}>
                                        <Text style={Styles.subTitleTextDefault}>
                                            {this.props.title ? this.props.title : this.props.chapterTitle}
                                        </Text>
                                    </View>
                                </View>
                            </View>
                        </View>
                        : <></>
                }

            </View>
        );
    }
}
