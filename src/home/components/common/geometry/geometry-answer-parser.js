import GeometryUtility from './geometry-utilities';

/*
    check AB = 10 CM
    check CBA = 30 D
    sum AB EF _TOT
    sum ABC CDE EFG HLD _ANGSUM
    check _ANGSUM = 360
*/

export default class GeometryAnswerScriptParser {

    static keywords = {
        check: true,
        sum: true,
        assign: true,
        angle: true,
        length: true
    };

    static operators = {
        "=": true,
        "!=": true
    }

    static allLetters(inputtxt) {

        if (inputtxt[0] == "_") return true;

        var letters = /^[A-Za-z]+$/;
        if (inputtxt.match(letters)) {
            return true;
        }
        else {
            return false;
        }
    }


    static extractVariables(line) {

        let tokens = line.split(" ");
        let _tokens = line.split(" ");
        let variables = {};

        tokens.map(token => {

            if (this.keywords[token] != true && this.operators[token] != true) {

                if (this.allLetters(token)) {
                    variables[token] = [];
                }
            }
        });

        return variables;
    }

    static getAllVariables(script) {

        if (!script) return null;

        if (typeof script != 'string') return script;

        script = script.replace(/\u21B5/g, '\\n');
        let lines = script.split("\\n");
        lines = lines.map(line => line.trim());

        let variables = {};
        lines.map(line => {

            let vars = this.extractVariables(line);
            variables = { ...variables, ...vars };
        });

        return variables;
    }


    static getValues(variable, obj, pixelsPerCM) {

        let p = {};

        switch (variable.length) {

            //Angle
            case 1: {

                return {};
            }
                break;

            // length in CM
            case 2: {
                let labels = [];

                for (let i = 0; i < 2; i++) {

                    if (obj['startLabel']) {

                        if (obj['startLabel'].label == variable[i]) {

                            labels.push(obj.startLabel);
                            continue;
                        }
                    }

                    if (obj['endLabel']) {

                        if (obj['endLabel'].label == variable[i]) {

                            labels.push(obj.endLabel);
                            continue;
                        }
                    }

                    obj.intermediatePoints.map(point => {
                        if (point.label == variable[i]) {
                            labels.push(point);
                        }
                    });
                }

                if (labels.length == 2) {

                    let length = GeometryUtility.distance(labels[0], labels[1]) / pixelsPerCM;
                    return {
                        value: length,
                        type: "LENGTH",
                        obj
                    };
                }

                return {};
            }
                break;

            //angle
            case 3: {

                let labels = [];

                for (let i = 0; i < 3; i++) {

                    if (obj['startLabel']) {

                        if (obj['startLabel'].label == variable[i]) {

                            labels.push(obj.startLabel);
                            continue;
                        }
                    }

                    if (obj['endLabel']) {

                        if (obj['endLabel'].label == variable[i]) {

                            labels.push(obj.endLabel);
                            continue;
                        }
                    }

                    obj.intermediatePoints.map(point => {
                        if (point.label == variable[i]) {
                            labels.push(point);
                        }
                    });
                }

                if (labels.length == 2) {

                    //check for the angle label
                    let centerLabel = labels.filter(label => label.label == variable[1]);

                    if (centerLabel.length != 0) {
                        return {
                            line: labels,
                            obj
                        }
                    }
                }

                return {};
            }
                break;

        }

        return {};
    }


    static findValuesForVariables(variables, objects, pixelsPerCM) {

        if (!variables) return variables;

        objects.map(obj => {

            switch (obj.type) {

                case "LINE": {

                    let keys = Object.keys(variables);
                    keys.map(variable => {

                        let o = this.getValues(variable, obj, pixelsPerCM);

                        if (Object.keys(o).length > 0) {
                            variables[variable].push(o);
                        }
                    });
                }
                    break;
            }
        });

        let angleObjs = objects.filter(obj => {

            if (obj.type == "ANGLE_LABEL") {

                return obj;
            }
        });

        let keys = Object.keys(variables);
        keys.map(variable => {

            //calculate angle
            if (variable.length == 3) {

                let obj = variables[variable];

                // we can only calculate the angle if we have two lines
                if (obj.length == 2) {

                    let l1 = obj[0].line;
                    let l2 = obj[1].line;

                    let mappedAngle = angleObjs.filter(angle => {

                        angleLines = angle['angleLines'];

                        if (angleLines?.length == 2) {

                            if (angleLines[0]['startLabel']?.label == l1[0]?.label
                                || angleLines[1]['startLabel']?.label == l1[0]?.label
                                || angleLines[0]['startLabel']?.label == l1[1]?.label
                                || angleLines[1]['startLabel']?.label == l1[1]?.label
                                || angleLines[0]['startLabel']?.label == l2[0]?.label
                                || angleLines[1]['startLabel']?.label == l2[0]?.label
                                || angleLines[0]['startLabel']?.label == l2[1]?.label
                                || angleLines[1]['startLabel']?.label == l2[1]?.label
                                //|| this.checkIntermediatePoints(angleLines, l1, l2)
                            ) {

                                if (angleLines[0]['endLabel']?.label == l1[0]?.label
                                    || angleLines[1]['endLabel']?.label == l1[0]?.label
                                    || angleLines[0]['endLabel']?.label == l1[1]?.label
                                    || angleLines[1]['endLabel']?.label == l1[1]?.label
                                    || angleLines[0]['endLabel']?.label == l2[0]?.label
                                    || angleLines[1]['endLabel']?.label == l2[0]?.label
                                    || angleLines[0]['endLabel']?.label == l2[1]?.label
                                    || angleLines[1]['endLabel']?.label == l2[1]?.label
                                    //|| this.checkIntermediatePoints(angleLines, l1, l2)
                                ) {
                                    return angle;
                                }
                            }
                        }
                    });

                    let angle = GeometryUtility.angleBetweenTwoLines(l1, l2, variable, mappedAngle);

                    mappedAngle = this.filterAngleForVariable(variable, mappedAngle);

                    variables[variable] = {
                        value: angle,
                        type: "ANGLE",
                        markedAngle: mappedAngle
                    }
                }
                else {
                    variables[variable] = {};
                }
            }
            else if (variable.length == 2) {

                variables[variable] = {
                    ...variables[variable][0]
                }
                delete variables[variable]['obj'];

            }
        });

        return variables;
    }

    static checkIntermediatePoints(angleLines, l1, l2) {


        let points = angleLines[0].intermediatePoints.filter(p => {

            if (p?.label == l1[0]?.label
                || p?.label == l1[1]?.label
                || p?.label == l2[0]?.label
                || p?.label == l2[1]?.label
            ) {

                let anyPoints = angleLines[1]?.intermediatePoints.filter(p => {

                    if (p?.label == l1[0]?.label
                        || p?.label == l1[1]?.label
                        || p?.label == l2[0]?.label
                        || p?.label == l2[1]?.label
                    ) {

                        return true;
                    }
                });

                return anyPoints.length > 0;
            }
        });

        return points.length > 0;
    }

    static filterAngleForVariable(variable, markedAngles) {


        markedAngles = markedAngles.filter(mAngle => {

            let angleKeys = {};
            let angleLines = mAngle?.angleLines;
            if (angleLines && angleLines.length == 2) {

                angleLines.map(line => {

                    if (angleKeys[line?.startLabel?.label]) {
                        angleKeys[line?.startLabel?.label] = angleKeys[line?.startLabel?.label] + 1;
                    }
                    else {
                        angleKeys[line?.startLabel?.label] = 1;
                    }

                    if (angleKeys[line?.endLabel?.label]) {
                        angleKeys[line?.endLabel?.label] = angleKeys[line?.endLabel?.label] + 1;
                    }
                    else {
                        angleKeys[line?.endLabel?.label] = 1;
                    }

                    line.intermediatePoints.filter(point => {

                        if (angleKeys[point.label]) {
                            angleKeys[point.label] = angleKeys[point.label] + 1;
                        }
                        else {
                            angleKeys[point.label] = 1;
                        }
                    })
                });

                if (angleKeys[variable[0]] == 1
                    && angleKeys[variable[1]] == 2
                    && angleKeys[variable[2]] == 1) {

                    return true;
                }
                else {

                    return false;
                }
            }
            else {
                return false;
            }
        });

        return markedAngles;
    }

    static evaulate(script, variables, objects) {

        let answers = [];

        if (!script) return null;

        if (typeof script != 'string') return script;

        script = script.replace(/\u21B5/g, '\n');
        let lines = script.split("\n");
        lines = lines.map(line => line.trim());

        lines.map(line => {

            let tokens = line.split(" ");
            switch (tokens[0]) {

                case 'objecttype':
                    answers.push(this.objecttype(tokens, variables, objects));
                    break;

                case 'checkslope':
                    answers.push(this.checkslope(tokens, variables, objects));
                    break;

                case 'check':
                    answers.push(this.check(tokens, variables));
                    break;

                case 'sum':
                    this.sum(tokens, variables);

            }
        });

        return answers;
    }

    static objecttype(tokens, variables, objects) {

        if (tokens.length == 4 && tokens[1].length == 2) {

            let line = this.getLine(tokens[1], objects);

            if (line && line.lineType == tokens[3]) {
                return true;
            }

            return false;
        }
    }

    static checkslope(tokens, variables, objects) {

        if (tokens.length == 4 || tokens.length == 6) {


            let line1 = this.getLine(tokens[1], objects);
            let line2 = this.getLine(tokens[3], objects);

            let lhs = line1? line1.slope: tokens[1];
            let rhs = line2? line2.slope: tokens[3];

            if (lhs && rhs) {

                let delta = 0.5;

                if (tokens.length == 6 && tokens[4].toLowerCase() == "delta")
                    delta = parseFloat(tokens[5]);

                let isTrue = this.validate(tokens[2], lhs, rhs, delta);
                return isTrue;
            }
        }
    }

    static check(tokens, variables) {

        if (tokens.length >= 4 && tokens.length <= 7) {

            let angleLabel = null;

            // get the value for the variable from populated canvas coordinates
            let lhs = this.allLetters(tokens[1]) ? variables[tokens[1]]?.value : parseFloat(tokens[1]);
            //check the rhs is value or variable
            let rhs = this.allLetters(tokens[3]) ? variables[tokens[3]]?.value : parseFloat(tokens[3]);

            let delta = 1;
            if (tokens.length == 6 && tokens[4].toLowerCase() == "delta")
                delta = parseFloat(tokens[5]);

            if (tokens[1].length == 3) /** angle */ {

                let doCheckForAngle = true;
                if (tokens.length == 7 && tokens[6] == 'no-angle-label') {

                    doCheckForAngle = false;
                }
                else if (tokens.length == 5 && tokens[4] == 'no-angle-label') {

                    doCheckForAngle = false;
                }

                let vari = variables[tokens[1]]?.markedAngle?.length > 0 ? variables[tokens[1]]?.markedAngle[0] : null;
                angleLabel = vari?.points.length > 0 ? vari['points'][0].label : null;

                if (angleLabel) {
                    angleLabel = parseFloat(angleLabel);
                }

                if (doCheckForAngle == false && lhs && rhs) {

                    let isTrueList = lhs.filter(a => {

                        return this.validate(tokens[2], a, rhs, delta);
                    });

                    return isTrueList.length > 0;
                }

                if (lhs && rhs && angleLabel) {

                    let angles = variables[tokens[1]];

                    let isTrue = this.validate(tokens[2], angleLabel, rhs, delta);
                    // this will execute only for validating angle against label angle object.
                    if (isTrue == true && angleLabel != null) {

                        let isTrueList = angles.value.filter(a => {

                            return this.validate(tokens[2], a, angleLabel, delta);
                        });

                        return isTrueList.length > 0;
                    }
                    else if (tokens[1].length == 3) {
                        return false;
                    }
                }
                else {
                    return false;
                }
            }


            //if the value is present use it
            if (lhs && rhs) {

                let isTrue = this.validate(tokens[2], lhs, rhs, delta);

                // // this will execute only for validating angle against label angle object.
                // if (isTrue == true && angleLabel != null) {

                //     return this.validate(tokens[2], lhs, angleLabel, delta);
                // }
                // else if (tokens[1].length == 3) {
                //     return false;
                // }

                return isTrue;
            }
        }

        return false;
    }

    static sum(tokens, variables) {

        let sum = 0;
        if (tokens.length > 3) {

            for (let i = 1; i < tokens.length - 1; i++) {

                let val = this.allLetters(tokens[i]) ? variables[tokens[i]]?.value : null;

                if (val == null) {
                    //console.log("value for '", tokens[i], "' not available");
                    return false;
                }

                sum += val;
            }
        }

        variables[tokens[tokens.length - 1]] = {
            value: sum
        }
    }

    static validate(operator, lhs, rhs, delta) {

        switch (operator) {

            case "=":
                if (lhs >= rhs - delta && lhs <= rhs + delta) return true;
                return false;

            case '>':
                if (lhs > rhs) return true;
                return false;

            case '<':
                if (lhs < rhs) return true;
                return false;
        }

        return false;
    }

    static getLine(lineseg, payload) {

        if (lineseg.length != 2) return null;

        let labels = payload.filter(o => o.type == 'TEXT_LABEL' && (o.points[0].label == lineseg[0] || o.points[0].label == lineseg[1]));

        if (labels.length != 2) return null;

        let lines = payload.filter(o => o.lineType == "line" || o.lineType == 'lineseg' || o.lineType == 'ray');

        let l = lines.filter(line => {

            let count = 0;
            if (line?.startLabel?.label == lineseg[0]) {
               count++;
            }

            if (line?.endLabel?.label == lineseg[1]) {
                count++;
            }

            line?.intermediatePoints?.map(point => {
                if ( point.label == lineseg[0] || point.label == lineseg[1] ) {
                    count++;
                }
            });

            if (count == 2) return true;
        });

        if (l.length > 0) {
            return l[0]
        }

        return null;
    }

}