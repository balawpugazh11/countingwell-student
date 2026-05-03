
import React, { Component } from 'react';
import './help.scss'
import { Modal, ModalBody } from "reactstrap";
import { ImageConstants } from '../../../constants/constants';
import { getImageSource } from '../../../utility/image-source'

class Help extends Component {

    state = {
        show: false
    }


    onClickHelp = () => {
        this.setState({ show: true })
    }

    onClose = () => {
        this.setState({ show: false })
    }


    showHelpModal() {
        return (
            <Modal className="cw-custom-modal" isOpen={true} toggle={this.onClose} size={'lg'}>

                <ModalBody >
                    <div className="help-modal">
                        <div className="row">
                            <div className="col">
                                <img className="close-icon cursor-pointer" onClick={this.onClose} src={getImageSource(ImageConstants.CROSS)} />
                            </div>
                        </div>

                        <div className="text-center">
                            <div className="title">{this.props.title || "Are you sure you want to Archive this item?"}</div>
                        </div>

                    </div>
                </ModalBody>

            </Modal >)
    }


    render() {
        return (
            <>
                <span className="help-wrapper" onClick={this.onClickHelp}><img className="icon-15" src={getImageSource(ImageConstants.HELP_BLUE)} /> <span className="text-primary">Help</span> </span>
                {this.state.show ? this.showHelpModal() : ""}
            </>
        );
    }
}

export default Help;