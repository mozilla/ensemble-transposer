const startTime = process.hrtime();

const fs = require('fs');
const path = require('path');
const processData = require('./processData');


exports.default = async () => {
    // A misconfigured deployment would otherwise quietly write to ./target and
    // exit successfully while the bucket goes stale.
    const configError = getOutputConfigError();
    if (configError) {
        // eslint-disable-next-line no-console
        console.error(`Error: ${configError}`);
        // eslint-disable-next-line n/no-process-exit
        process.exit(1);
    }

    const datasetConfigDirectory = path.join(__dirname, '../config/datasets');
    const configFilenames = fs.readdirSync(datasetConfigDirectory);

    const processPromises = [];

    for (const configFilename of configFilenames) {
        const datasetName = configFilename.replace('.json', '');
        const datasetConfig = JSON.parse(
            fs.readFileSync(
                path.join(datasetConfigDirectory, configFilename),
                'utf8',
            )
        );

        processPromises.push(
            processData(datasetName, datasetConfig)
        );
    }

    try {
        await Promise.all(processPromises);

        const timeDifference = process.hrtime(startTime);
        const nanosecondsInEachSecond = 1e9;
        const timePrecision = 5;

        // timeDifference is an array where the first element is the number of
        // seconds that have passed and the second element is the number of
        // *additional* nanoseconds that have passed
        const elapsedSeconds = timeDifference[0] +
                               (timeDifference[1] / nanosecondsInEachSecond);

        // eslint-disable-next-line no-console
        console.log(`Wrote all files in ${elapsedSeconds.toPrecision(timePrecision)}s`);
    } catch (err) {
        if (err.stack) {
            // eslint-disable-next-line no-console
            console.error('Error:', err.stack);
        } else if (err.message) {
            // eslint-disable-next-line no-console
            console.error('Error:', err.message);
        } else {
            // eslint-disable-next-line no-console
            console.error('Error:', err);
        }

        // eslint-disable-next-line n/no-process-exit
        process.exit(1);
    }
}

function getOutputConfigError() {
    if (process.env.LOCAL_OUTPUT) return;

    if (process.env.GCS_BUCKET_NAME === '') {
        return 'GCS_BUCKET_NAME is set but empty. Set it to a bucket name, or unset it to write to ./target.';
    }

    if (process.env.AWS_BUCKET_NAME !== undefined && process.env.GCS_BUCKET_NAME === undefined) {
        return 'S3 output was removed in 4.0.0. Set GCS_BUCKET_NAME to upload to GCS, or unset AWS_BUCKET_NAME to write to ./target.';
    }
}
