const Permission = require('../models/Permission');

exports.getRolePermissions = async (req, res) => {
    try {
        const { schoolId, role } = req.params;

        if (!schoolId || !role) {
            return res.status(400).json({ message: "School ID and Role are required" });
        }

        const permissions = await Permission.findOne({ schoolId, role });

        if (!permissions) {
            return res.status(200).json({
                message: "No permissions configured for this role",
                modules: []
            });
        }

        res.status(200).json(permissions);
    } catch (error) {
        console.error("Error in getRolePermissions:", error);
        res.status(500).json({ message: "Internal server error", error: error.message });
    }
};

exports.updateRolePermissions = async (req, res) => {
    const maxRetries = 3;
    let retryCount = 0;

    while (retryCount < maxRetries) {
        try {
            const { schoolId, role, modules } = req.body;

            if (!schoolId || !role) {
                return res.status(400).json({ message: "School ID and Role are required" });
            }

            // UPSERT: Update if exists, create if not
            const updatedPermissions = await Permission.findOneAndUpdate(
                { schoolId, role },
                { modules },
                { new: true, upsert: true, setDefaultsOnInsert: true }
            );

            return res.status(200).json({
                message: "Permissions updated successfully",
                data: updatedPermissions
            });
        } catch (error) {
            retryCount++;
            console.error(`Error in updateRolePermissions (attempt ${retryCount}/${maxRetries}):`, error.message);
            
            // If it's a network error and we have retries left, wait and retry
            if (retryCount < maxRetries && (error.name === 'MongoNetworkError' || error.message.includes('SSL'))) {
                await new Promise(resolve => setTimeout(resolve, 1000 * retryCount)); // Exponential backoff
                continue;
            }
            
            // If all retries failed or it's not a network error, return error
            return res.status(500).json({ 
                message: "Failed to update permissions. Please try again.", 
                error: error.message 
            });
        }
    }
};
