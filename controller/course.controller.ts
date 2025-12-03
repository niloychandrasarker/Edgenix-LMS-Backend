// file: course.controller.ts @ /upload course

import { NextFunction, Request, Response } from "express";
import { CatchAsyncError } from "../middleware/catchAsyncError";
import { createCourse } from "../services/course.service";
import ErrorHandler from "../utils/ErrorHandler";
import cloudinary from "cloudinary";
import courseModel from "../models/course.model";
import { redis } from "../utils/redis";
import mongoose from "mongoose";

//upload course
export const uploadCourse = CatchAsyncError(
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = req.body;
      const thumbnail = data?.thumbnail;

      // Only upload if thumbnail is a string (base64 or URL)
      if (thumbnail && typeof thumbnail === "string") {
        const myCloud = await cloudinary.v2.uploader.upload(thumbnail, {
          folder: "courses",
        });
        data.thumbnail = {
          public_id: myCloud.public_id,
          url: myCloud.secure_url,
        };
      }

      createCourse(data, res, next);
    } catch (error: any) {
      return next(new ErrorHandler(error.message, 500));
    }
  }
);

export const editCourse = CatchAsyncError(
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = req.body;
      const thumbnail = data.thumbnail;
      const courseId = req.params.id;

      // 1. Handle Thumbnail Update - only if thumbnail is a string (new upload)
      if (thumbnail && typeof thumbnail === "string") {
        // Get the existing course to access old thumbnail
        const existingCourse = await courseModel.findById(courseId);

        // Destroy the old thumbnail image from Cloudinary if it exists
        if (
          existingCourse?.thumbnail &&
          typeof existingCourse.thumbnail === "object" &&
          "public_id" in existingCourse.thumbnail
        ) {
          await cloudinary.v2.uploader.destroy(
            (existingCourse.thumbnail as any).public_id
          );
        }

        // Upload the new thumbnail
        const myCloud = await cloudinary.v2.uploader.upload(thumbnail, {
          folder: "courses",
        });

        // Update data object with new thumbnail details
        data.thumbnail = {
          public_id: myCloud.public_id,
          url: myCloud.secure_url,
        };
      }

      // 2. Find and Update Course
      const course = await courseModel.findByIdAndUpdate(
        courseId,
        {
          $set: data,
        },
        { new: true } // Return the updated document
      );

      // 3. Send Success Response
      res.status(201).json({
        success: true,
        course,
      });
    } catch (error: any) {
      return next(new ErrorHandler(error.message, 500));
    }
  }
);

//get single course
export const getSingleCourse = CatchAsyncError(
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const courseId = req.params.id;
      const isCathedExist = await redis.get(courseId);

      if (isCathedExist) {
        const course = JSON.parse(isCathedExist);
        return res.status(200).json({
          success: true,
          course,
        });
      } else {
        const course = await courseModel
          .findById(req.params.id)
          .select(
            "-courseData.videoUrl -courseData.suggestion -courseData.questions -courseData.links"
          );

          await redis.set(courseId, JSON.stringify(course));

        res.status(200).json({
          success: true,
          course,
        });
      }
    } catch (error: any) {
      return next(new ErrorHandler(error.message, 500));
    }
  }
);

//get all courses
export const getAllCourses = CatchAsyncError(
  async (req: Request, res: Response, next: NextFunction) => {
    
    try {
        const isCathedExist = await redis.get("all_courses");
    if (isCathedExist) {
      const courses = JSON.parse(isCathedExist);
      return res.status(200).json({
        success: true,
        courses,
      });
    }
    else{
          const courses = await courseModel
        .find()
        .select(
          "-courseData.videoUrl -courseData.suggestion -courseData.questions -courseData.links"
        );

        await redis.set("all_courses", JSON.stringify(courses));
      res.status(200).json({
        success: true,
        courses,
      });
    }
    } catch (error: any) {
      return next(new ErrorHandler(error.message, 500));
    }
  }
);

//get course content only for valided users
export const getCourseByUser = CatchAsyncError(async (req: Request, res: Response, next: NextFunction) => {
    try {
        const userCourseList = req.user?.courses; // Assumes user object is attached to request with a 'courses' array
        const courseId = req.params.id;

        // Check if the course ID exists in the user's purchased course list
        const courseExists = userCourseList?.find(
            (course: any) => course._id.toString() === courseId
        );

        if (!courseExists) {
            return next(
                new ErrorHandler("You are not eligible to access this course", 404)
            );
        }

        const course = await courseModel.findById(courseId);
        const content = course?.courseData;

        res.status(200).json({
            success: true,
            content,
        });
    } catch (error: any) {
        return next(new ErrorHandler(error.message, 500));
    }
});
