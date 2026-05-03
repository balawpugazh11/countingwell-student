import React from 'react';
import './table-component.scss';
import { Constants, ImageConstants } from '../../../constants/constants';
import { getImageSource } from '../../../utility/image-source'


class CWTable extends React.Component {

    constructor(props) {
        super(props);
    }

    handleClick = () => {

        alert(this.state.message);
    }

    render() {

        return (
            <div className="report">
                <div className="table-responsive">
                    <table className="cw-table">
                        <thead>
                            <tr className="header">
                                <th className="icon-column"></th>
                                {this.props.headers.map((title, index) => (
                                    <th key={index} className="title" scope="col">{title}</th>
                                ))}
                            </tr>
                        </thead>

                        <tbody className="content">
                            {this.props.records.map((fields, index) => (
                                <tr key={index} className="row-card">
                                    <td>
                                        <div className="icon-box">
                                            {this.props.showIcons && this.props.icons && this.props.icons[index] ?
                                                <img className="icon" src={getImageSource(this.props.icons[index])} alt="icon" />
                                                :
                                                <div className={`icon-circle icon-circle-color-${(index % 4)}`} ></div>
                                            }
                                        </div>
                                    </td>

                                    {fields.map((field, fieldIndex) => (
                                        <td key={fieldIndex} className={fieldIndex === 0 ? "title" : "value"}>
                                            {field}
                                        </td>
                                    ))}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        );
    }
}

export default CWTable;