import { useState } from "react";

const AboutSection = ({ userData, isOwnProfile, onSave }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [about, setAbout] = useState(userData?.about || "");

  const handleSave = () => {
    setIsEditing(false);
    onSave({ about });
  };

  return (
    <div className="bg-white shadow rounded-lg p-6 mb-6">
      <h2 className="text-xl font-semibold mb-4">About</h2>

      {/* Show for non-own profiles */}
      {!isOwnProfile && userData?.about && <p>{userData.about}</p>}

      {/* Show for non-own profiles when no about exists */}
      {!isOwnProfile && !userData?.about && (
        <p className="text-gray-500">No about information available</p>
      )}

      {/* Editing section for own profile */}
      {isOwnProfile && (
        <>
          {isEditing ? (
            <>
              <textarea
                value={about}
                onChange={(e) => setAbout(e.target.value)}
                className="w-full p-2 border rounded"
                rows="4"
                placeholder="Tell us about yourself..."
              />
              <div className="flex gap-2 mt-2">
                <button
                  onClick={handleSave}
                  className="bg-primary text-white py-2 px-4 rounded hover:bg-primary-dark 
                  transition duration-300"
                >
                  Save
                </button>
                <button
                  onClick={() => {
                    setIsEditing(false);
                    setAbout(userData?.about || "");
                  }}
                  className="bg-gray-500 text-white py-2 px-4 rounded hover:bg-gray-600 
                  transition duration-300"
                >
                  Cancel
                </button>
              </div>
            </>
          ) : (
            <>
              <p>{userData?.about || "No about information added yet."}</p>
              <button
                onClick={() => setIsEditing(true)}
                className="mt-2 text-primary hover:text-primary-dark transition duration-300"
              >
                {userData?.about ? "Edit" : "Add About"}
              </button>
            </>
          )}
        </>
      )}
    </div>
  );
};
export default AboutSection;
