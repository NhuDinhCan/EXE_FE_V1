import api from "./api"

export const suggestUniversity = (careerId, score) => {
    return api.post("/university/suggest", {
        careerId,
        score
    });
};