import GeometryUtility from './geometry-utilities';

export default class GeometryDataExtractor {

    static extractor(objects, pixelsPerCM) {

        let labels = [];
        let lines = [];
        let angles = [];

        objects = JSON.parse(JSON.stringify(objects));

        objects.map(obj => {

            switch (obj.type) {

                case "LINE":
                    lines.push(obj);
                    break;

                case "TEXT_LABEL":
                case "SYMBOL_LABEL":
                    labels.push(obj);
                    break;

                case "ANGLE_LABEL":
                    angles.push(obj);
                    break;
            }
        });

        lines.map(line => {

            let p1 = line.points[0];
            let p2 = line.points[1];

            let intermediatePoints = [];

            labels.map(label => {

                let labelPoint = JSON.parse(JSON.stringify(label.points[0]));
                let isOnTheLine = GeometryUtility.isBetween(p1, labelPoint, p2, pixelsPerCM / 7);

                if (isOnTheLine && GeometryUtility.isPointInsideCircle(labelPoint, p1, pixelsPerCM / 5)) {
                    line['startLabel'] = labelPoint;
                }
                else if (isOnTheLine && GeometryUtility.isPointInsideCircle(labelPoint, p2, pixelsPerCM / 5)) {
                    line['endLabel'] = labelPoint;
                }
                else if (isOnTheLine) {
                    intermediatePoints.push(label.points[0]);
                }
            });


            angles.map(label => {

                let labelPoint = JSON.parse(JSON.stringify(label.points[0]));

                let arcStartPoint = { x: labelPoint.startAngleX, y: labelPoint.startAngleY };
                let arcEndPoint = { x: labelPoint.endAngleX, y: labelPoint.endAngleY };

                let isOnTheLine1 = GeometryUtility.isBetween(p1, arcStartPoint, p2, pixelsPerCM / 7);
                let isOnTheLine2 = GeometryUtility.isBetween(p1, arcEndPoint, p2, pixelsPerCM / 7);

                if (isOnTheLine1 || isOnTheLine2) {

                    if (label['angleLines']) {
                        label['angleLines'].push(line);
                    }
                    else {
                        label['angleLines'] = [line];
                    }
                }
            });

            line['intermediatePoints'] = intermediatePoints;
        });

        return objects;
    }
}