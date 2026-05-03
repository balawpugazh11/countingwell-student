let Constants = require("../utils/constants");
let StatusCode = require("../utils/constants").STATUS_CODE;
let DataStore = require("../utils/data-store").DataStore;
let Utility = require("../utils/utility");
let ObjectID = require("mongodb").ObjectID;
let Responder = require("../../../api-engine/responder");
// const TrustedComms = require("twilio/lib/rest/preview/TrustedComms");
let checkAccess = require("../whitelisting/api-whitelisting").checkAccess;

function sessionValidation(req, res, next) {

    if (Constants.EXCLUDE_STAFFS_URLS_SESSION_VALIDATION.indexOf(req.path) === -1) {

        let sessionToken = req.cookies['school-user-session-token'];
            // let sessionToken = '5a4c09b3-9e4f-4c3c-83d4-41b8067f5483'

        if (!sessionToken) {
            Responder.sendResponse(StatusCode.INVALID_DATA, { message: 'School user session token is required in request headers.' }, res, req);
            return;
        }

        let collection = req.database.collection(DataStore.STAFFS_SESSION);
        collection.find({ sessionToken }).toArray((err, data) => {

            if (err) {
                Responder.sendResponse(StatusCode.SERVER_ERROR, { message: 'Error fetching session token details.' }, res, req);
                return;
            }

            let sessionExpired = data.length > 0 ? (data[0].expiryTime > Utility.getTime() ? false : true) : true;

            if (sessionExpired) {
                Responder.sendResponse(StatusCode.SESSION_EXPIRED, { message: 'Authentication failed' }, res, req);
                return;
            }

            let sessionDetails = data[0];
            let userId = ObjectID(sessionDetails["userId"]);
            getUserDetails(req.database, { _id: userId }, (err, userDetails) => {

                if (err) {
                    Responder.sendResponse(StatusCode.SERVER_ERROR, { message: 'Error fetching school user details.' }, res, req);
                    return;
                }

                userDetails = userDetails[0]

                if (userDetails.isVerified == 'false' && !req.path.startsWith('/api/school/authentication/logout')) {

                    Responder.sendResponse(StatusCode.PARTIAL_SUCCESS, { message: 'You are not verified.' }, res, req);
                    return;

                }

                req.profile = {
                    userId: userDetails["_id"].toString(),
                    countryCode: userDetails.countryCode,
                    schoolId: userDetails['schoolId'],
                    types: sessionDetails.types,
                    boards: userDetails['boards'],
                    classes: userDetails['classes'],
                    sections: userDetails['sections'],
                    classDetails:userDetails['classDetails'],
                    class : userDetails['class']
                };
                // next()
                validateAccess(req, res, next)
            });
        });
    } else {
        next();
    }
}

function getUserDetails(db, userQuery, callback) {
    let collection = db.collection(DataStore.STAFFS);
    collection.find(userQuery).toArray((err, data) => {

        if (err) {
            
        }

        let collection = db.collection(DataStore.SCHOOL_CLASS_SECTION);

        let teacherQuery = {
            teacherId:userQuery._id.toString()
        }

        collection.find(teacherQuery).toArray((err, classData) => {

            let boards = []

            let classes = []

            let sections = []

            let classDetails = []

            boardsArrayOfObjects = []
            classesArrayOfObjects = []


            
            for (let i = 0; i < classData.length; i++){


                if (boards.indexOf(classData[i].board) === -1) {
                    boards.push(classData[i].board)
                    boardsArrayOfObjects.push({name : classData[i].board})
                }

                if (classes.indexOf(classData[i].class) === -1) {
                    classes.push(classData[i].class)
                    classesArrayOfObjects.push({name : classData[i].class})
                }

                if (sections.indexOf(classData[i].section) === -1) {
                    sections.push(classData[i].section)
                }

               


                let teacherClasses = {}


                teacherClasses = {
                    board: classData[i].board,
                    class: classData[i].class,
                    section: classData[i].section
                }

                if(classData[i].section === 'Not Aplicable') {
                    teacherClasses.section =  ''
                }



                classDetails.push(teacherClasses)
                
            }

            data[0].boards = boardsArrayOfObjects
            data[0].classes = classesArrayOfObjects
            data[0].sections = sections
            data[0].classDetails = classDetails
            data[0].class = classes
            callback(err, data)
        })

    })
}

function validateAccess(req, res, next) {
    if (req.path.startsWith("/api") === false) {
        next();
        return
    }
    if (Constants.EXCLUDE_STAFFS_URLS_SESSION_VALIDATION.indexOf(req.path) !== -1) {
        next();
        return;
    }
    if (checkAccess(req, res)) {
        next();
    } else {
        Responder.sendResponse(StatusCode.FORBIDDEN, { message: 'Unauthorized access' }, res, req);
        return;
    }
}

module.exports = {
    sessionValidation,
    validateAccess
};
