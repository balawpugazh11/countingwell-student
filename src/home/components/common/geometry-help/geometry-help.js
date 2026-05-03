import React, { Component } from 'react';
import './geometry-help.scss';
import Loading from '../cw-common-components/cw-loading/cw-loading.js';
import CanvasPreview from '../cw-common-components/canvas/canvas'
import GeometryTranspiler from '../cw-common-components/geometry/geometry-parser'
import GeometryHelpAPI from '../../api/geometry-help'
import PaginationComponent from "../cw-common-components/cw-pagination/cw-pagination";
import Utils from '../../constants/utils'
import Constants from "../../constants/constants.js";

class AppExplore extends Component {

    state = {
        geometryHelpList: [],
        meta: {},
        canvas: { render: { script: "" } }
    }
    canvasMaxWidth = 0
    canvasMaxHeight = 0

    constructor() {
        super()
        this.getGeometryHelp()
    }

    getGeometryHelp(payload = {}) {

        if (!payload.limt) payload.limit = 15
        GeometryHelpAPI.getGeometryHelps(payload)
            .then((data) => {
                if (data.response) {
                    this.setState({ geometryHelpList: data.response, meta: data.meta })
                }
            }).catch((err) => {
                this.setState({ geometryHelpList: [], })
            });

    }

    saveScript() {
        let payload = {
            title: "",
            canvas: this.state.canvas
        }

        GeometryHelpAPI.addGeometryHelp(payload)
            .then((data) => {
            }).catch((err) => {
                this.showToaster("error", 'Something went wrong');
            });

    }

    handleInputChange = (event) => {
        let script = event.target.value
        let canvas = {
            render: {
                script
            }
        }
        this.setState({ canvas })
    }

    runCanvasPreview() {
        try {
            let payload = GeometryTranspiler.transpile(this.state.canvas.render.script, Constants.CMRATIO, Constants.GEOMETRY_XOFFSET) //centimeter ratio and x offset
            if (payload) {
                let { maxWidth, maxHeight } = Utils.getCanvasSize(payload)
                this.canvasMaxWidth = maxWidth + 100
                this.canvasMaxHeight = maxHeight + 100
            }
            this.setState({ canvasCoordinates: payload || [], rotate: false })
        } catch (e) { }
    }

    onClickScript(selectedGeometry, index) {
        this.setState({ canvas: selectedGeometry.canvas, selectedIndex: index }, () => {
            this.runCanvasPreview()
        })
    }

    onPageSelected(selectedPage) {
        let payload = {
            page: selectedPage,
        }
        this.getGeometryHelp(payload);
    }

    clearScript() {
        let script = ""
        let canvas = {
            render: {
                script
            }
        }
        this.setState({ canvas, selectedIndex: "" }, () => {
            this.runCanvasPreview()
        })
    }


    render() {
        return (
            <div className="mt-5 mx-5 geometry-help shadow card">
                <div className="bg-white card-header">
                    <div className='row'>
                        <div className='col'>
                            <h3 className="cw-inline mb-0 d-inline-block">Geometry Playground</h3>
                        </div>
                    </div>
                </div>
                <div className="card-body set-height">
                    <div>
                        <div className="row">

                            <div className="col">
                                <div>
                                    <div>
                                        <h5>Sample Scripts</h5>
                                    </div>
                                    <div id="geometry-scroll-1" className="geometry-help-wrapper">
                                        {
                                            this.state.geometryHelpList.length ? this.state.geometryHelpList.map((geometry, index) => (
                                                <div className={`card cursor-pointer p-2 mt-2  ${this.state.selectedIndex === index ? "selected-card" : ""}`} onClick={() => this.onClickScript(geometry, index)}>
                                                    <label>{index + 1}. {geometry.title}</label>
                                                </div>
                                            )) : ""
                                        }</div>
                                </div>
                                <div className='m-2 text-right'>
                                    {this.state.meta.totalPages > 1 ? <PaginationComponent totalPages={this.state.meta.totalPages} selectedPage={this.state.selectedPage || 1} onPageSelected={this.onPageSelected.bind(this)} /> : ''}
                                </div>
                            </div>

                            <div className="col px-0">
                                <div>
                                    <div>
                                        <h5>Script</h5>
                                    </div>
                                    <div className="pt-2">
                                        <textarea
                                            value={this.state.canvas.render.script}
                                            onChange={this.handleInputChange}
                                            rows={10}
                                            placeholder={'Enter your script here...'}
                                        />
                                    </div>
                                </div>
                                <div className="text-right">
                                    <button className="btn btn-primary btn-sm" onClick={() => { this.clearScript() }} >
                                        Clear
                                    </button>
                                    <button className="btn btn-success btn-sm" onClick={() => { this.runCanvasPreview() }} >
                                        <i className="ni ni-button-play" /> Run
                                    </button>
                                    {/* <button className="float-right btn btn-success btn-md" onClick={() => { this.saveScript() }} >
                                        Save
                                    </button> */}
                                </div>
                                <div>
                                    <div>
                                        <h5>Output</h5>
                                    </div>
                                    <div className="pt-2">
                                        <CanvasPreview id={Math.random()} coordinates={this.state.canvasCoordinates || []} maxWidth={this.canvasMaxWidth} maxHeight={this.canvasMaxHeight} />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div >
        );
    }
}

export default AppExplore;