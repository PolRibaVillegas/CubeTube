package com.tecnocampus.LS2.protube_back.persistance;

import com.tecnocampus.LS2.protube_back.domain.CommentSection;
import com.tecnocampus.LS2.protube_back.domain.Session;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

@Repository
public interface SessionRepository extends JpaRepository<Session, String> {
    @Query("SELECT s FROM Session s WHERE s.user_id = :userId")
    Session findByUserId(@Param("userId") int userId);
}
