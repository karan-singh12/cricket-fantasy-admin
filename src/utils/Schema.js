import * as Yup from "yup";
import { MESSAGE } from "./validationMessage";
import {
  EMAIL_REGEX,
  MOBILE_REGEX,
  NOSPACE_REGEX,
  PASSWORDS_REGEX,
} from "./constants";
import moment from "moment-timezone";

export let email = Yup.string()
  .max(70, "Email must be no more than 70 characters")
  .required(MESSAGE.REQUIRED)
  .email(MESSAGE.EMAIL)
  .matches(EMAIL_REGEX, MESSAGE.EMAIL);

let name = Yup.string()
  .max(60, "Name should not be longer than 60 characters")
  .required(MESSAGE.REQUIRED)
  .matches(NOSPACE_REGEX, MESSAGE.NO_SPACE);

let mobile = Yup.string().matches(MOBILE_REGEX, MESSAGE.PHONE);

export const CreatorAddSchema = Yup.object({
  name,
  email,
  mobile,
  password: Yup.string()
    .required(MESSAGE.REQUIRED)
    .matches(PASSWORDS_REGEX, MESSAGE.PASSWORD),
  cPassword: Yup.string()
    .oneOf([Yup.ref("password"), null], MESSAGE.CPASSWORD)
    .required(MESSAGE.REQUIRED),
});
// Add Mode Schema (your existing one, with small cleanup)
export const fantasyPointAddSchema = Yup.object().shape({
  action: Yup.string()
    .required("Action is required")
    .matches(
      /^[a-zA-Z0-9_]+$/,
      "Only letters, numbers and underscores allowed (no spaces or special characters)"
    )
    .test(
      "no-empty",
      "Action cannot be empty",
      (value) => value && value.trim().length > 0
    ),

  points: Yup.number()
    .required("Points are required")
    .positive("Points must be positive")
    .min(1, "Points must be at least 1")
    .max(100, "Points cannot exceed 100")
    .integer("Points must be a whole number"),

  description: Yup.string()
    .required("Description is required")
    .test(
      "no-empty",
      "Description cannot be empty",
      (value) => value && value.trim().length > 0
    ),

  conditions: Yup.array()
    .of(
      Yup.object().shape({
        key: Yup.string()
          .required("Key is required")
          .matches(
            /^[a-zA-Z_]+$/,
            "Only letters and underscores allowed (no numbers or special characters)"
          )
          .test(
            "no-empty",
            "Key cannot be empty",
            (value) => value && value.trim().length > 0
          ),

        value: Yup.string()
          .required("Value is required")
          .test(
            "no-empty",
            "Value cannot be empty",
            (value) => value && value.trim().length > 0
          ),
      })
    )
    .min(1, "At least one condition is required"),
});


// Edit Mode Schema
export const fantasyPointEditSchema = Yup.object().shape({
  points_t20: Yup.number()
    .nullable()
    .min(0, "Points T20 must be at least 0")
    .max(100, "Points T20 cannot exceed 100")
    .integer("Points T20 must be a whole number"),

  points_odi: Yup.number()
    .nullable()
    .min(0, "Points ODI must be at least 0")
    .max(100, "Points ODI cannot exceed 100")
    .integer("Points ODI must be a whole number"),

  points_test: Yup.number()
    .nullable()
    .min(0, "Points Test must be at least 0")
    .max(100, "Points Test cannot exceed 100")
    .integer("Points Test must be a whole number"),

  points_t10: Yup.number()
    .nullable()
    .min(0, "Points T10 must be at least 0")
    .max(100, "Points T10 cannot exceed 100")
    .integer("Points T10 must be a whole number"),

  status: Yup.number()
    .oneOf([0, 1, 2], "Status must be 0, 1, or 2")
    .default(1),
});

export const adminSchema = Yup.object().shape({
  name: name,
  email: email,
  // phoneNumber: Yup.string()
  //   .required(MESSAGE.REQUIRED)
  //   .matches(MOBILE_REGEX, MESSAGE.PHONE),
});
export const userSchema = Yup.object({
  name: Yup.string()
    .trim("spaces not allowed")
    .strict(true)
  
    .test("not-only-spaces", "Name cannot be empty", value => !!value && value.trim().length > 0),

  email: Yup.string()
    .trim("spaces not allowed")
    .strict(true)
    .email("Enter a valid email"),
 

 phone: Yup.string()
  .matches(/^[0-9]*$/, "Phone number must contain only digits"),
 

    
  wallet_balance: Yup.number()
    .typeError("Wallet balance must be a number")
    .min(0, "Wallet balance must be at least 0")
    
});
export const subAdminSchema = Yup.object({
  name: name,
  email: email,
});

export const notificationSchema = Yup.object({
  title: Yup.string()
    .required("Title is required")
    .min(5, "Title must be at least 5 characters")
    .max(50, "Title must not exceed 50 characters"),
  content: Yup.string()
    .required("Content is required")
    .min(10, "Content must be at least 10 characters")
    .max(500, "Content must not exceed 500 characters"),
  user_ids: Yup.array()
    .min(1, "At least one user must be selected")
    .required("Users are required"),
});

const winningsSchema = Yup.object().shape({
  from: Yup.number()
    .required('From is required')
    .positive('From must be a positive number')
    .min(1, 'From must be at least 1'),
  to: Yup.number()
    .required('To is required')
    .positive('To must be a positive number')
    .min(Yup.ref('from'), 'To must be greater than or equal to From'),
  price: Yup.number()
    .required('Price is required')
    .min(0, 'Price cannot be negative'),
});

export const conestmanagerSchema = Yup.object({
  tournament_id: Yup.number().required('Tournament ID is required'),
  match_id: Yup.number().required('Match ID is required'),
  name: Yup.string()
    .matches(/^[A-Za-z\s]+$/, "Only letters and spaces are allowed")
    .test(
      "not-empty-after-trim",
      "Name cannot be empty",
      (value) => value && value.trim().length > 0
    )
    .required('Name is required'),
  
  entry_fee: Yup.number()
    .required('Entry fee is required')
    .min(0, 'Entry fee cannot be negative')
    .test(
      'entry-fee-validation',
      'Entry fee is required',
      function(value) {
        return value !== undefined && value !== null && value !== "";
      }
    ),
    
  total_spots: Yup.number()
    .required('Total spots is required')
    .min(1, 'Total spots must be at least 1'),
    
  per_user_entry: Yup.number()
    .required('Per user entry is required')
    .min(1, 'Per user entry must be at least 1')
    .test(
      'max-per-user-entry',
      'Per user entry cannot exceed total spots',
      function (value) {
        return value <= this.parent.total_spots;
      }
    ),
    
  total_prize_pool: Yup.number()
    .required('Total prize pool is required')
    .min(0, 'Total prize pool cannot be negative')
    .test(
      'prize-pool-validation',
      'Prize pool validation failed',
      function (value) {
        const entry_fee = Number(this.parent.entry_fee);
        const total_spots = Number(this.parent.total_spots);
        const commission_percentage = Number(this.parent.commission_percentage || 0);
        
        // Skip validation if required fields are not set
        if (!total_spots || entry_fee === undefined || entry_fee === null || entry_fee === "") {
          return true;
        }
        
        // For free contests, prize pool can be any non-negative value
        if (entry_fee === 0) {
          if (value < 0) {
            return this.createError({
              path: 'total_prize_pool',
              message: 'Prize pool cannot be negative',
            });
          }
          return true;
        }
        
        // For paid contests, calculate expected prize pool
        if (entry_fee > 0) {
          const totalRevenue = entry_fee * total_spots;
          const commissionAmount = totalRevenue * (commission_percentage / 100);
          const expectedPrizePool = Math.round(totalRevenue - commissionAmount);
          
          // Allow small difference for rounding
          if (Math.abs(value - expectedPrizePool) > 1) {
            return this.createError({
              path: 'total_prize_pool',
              message: `Expected prize pool: ${expectedPrizePool}, got: ${value}`,
            });
          }
        }
        
        return true;
      }
    ),
    
  contest_type: Yup.string()
    .oneOf(['single', 'multiple'], 'Invalid contest type')
    .required('Contest type is required'),
    
  commission_percentage: Yup.number()
    .test(
      'commission-validation',
      'Commission validation failed',
      function (value) {
        const entry_fee = Number(this.parent.entry_fee);
        
        // For free contests, commission must be 0
        if (entry_fee === 0) {
          if (value !== 0) {
            return this.createError({
              path: 'commission_percentage',
              message: 'Commission must be 0 for free contests',
            });
          }
          return true;
        }
        
        // For paid contests, commission is required
        if (entry_fee > 0) {
          if (value === undefined || value === null || value === "") {
            return this.createError({
              path: 'commission_percentage',
              message: 'Commission percentage is required for paid contests',
            });
          }
          
          if (value < 0 || value > 100) {
            return this.createError({
              path: 'commission_percentage',
              message: 'Commission must be between 0 and 100%',
            });
          }
        }
        
        return true;
      }
    ),
    
  winnings: Yup.array()
    .of(winningsSchema)
    .test(
      'winnings-structure-validation',
      'Winnings validation failed',
      function (value) {
        if (!value || !Array.isArray(value)) {
          return this.createError({
            path: 'winnings',
            message: 'Winnings must be an array',
          });
        }
        
        // Filter valid entries
        const validEntries = value.filter(item => 
          item.from && item.to && item.price !== "" && 
          !isNaN(Number(item.from)) && !isNaN(Number(item.to)) && !isNaN(Number(item.price))
        );
        
        if (validEntries.length === 0) {
          return this.createError({
            path: 'winnings',
            message: 'At least one valid winning entry is required',
          });
        }
        
        return true;
      }
    )
    .test(
      'ranks-within-total-spots',
      'Rank validation failed',
      function (value) {
        if (!value || !Array.isArray(value)) return false;
        
        const totalSpots = Number(this.parent.total_spots);
        if (!totalSpots) return true; // Skip if total spots not set
        
        const validEntries = value.filter(item => 
          item.from && item.to && item.price !== "" && 
          !isNaN(Number(item.from)) && !isNaN(Number(item.to))
        );
        
        for (const item of validEntries) {
          const from = Number(item.from);
          const to = Number(item.to);
          
          if (from < 1 || to < 1) {
            return this.createError({
              path: 'winnings',
              message: `Ranks must start from 1, got from: ${from}, to: ${to}`,
            });
          }
          
          if (from > totalSpots || to > totalSpots) {
            return this.createError({
              path: 'winnings',
              message: `Ranks must be within 1 to ${totalSpots}, got from: ${from}, to: ${to}`,
            });
          }
        }
        
        return true;
      }
    )
    .test(
      'no-overlapping-ranges',
      'Overlapping ranges detected',
      function (value) {
        if (!value || !Array.isArray(value)) return false;
        
        const validEntries = value.filter(item => 
          item.from && item.to && item.price !== "" && 
          !isNaN(Number(item.from)) && !isNaN(Number(item.to))
        );
        
        if (validEntries.length === 0) return true;
        
        // Sort by 'from' rank
        const sortedRanges = validEntries
          .map(item => ({ from: Number(item.from), to: Number(item.to) }))
          .sort((a, b) => a.from - b.from);
        
        // Check for overlaps
        for (let i = 0; i < sortedRanges.length - 1; i++) {
          const current = sortedRanges[i];
          const next = sortedRanges[i + 1];
          
          if (current.to >= next.from) {
            return this.createError({
              path: 'winnings',
              message: `Ranges overlap: ${current.from}-${current.to} and ${next.from}-${next.to}`,
            });
          }
        }
        
        return true;
      }
    )
    .test(
      'prize-distribution-validation',
      'Prize distribution validation failed',
      function (value) {
        if (!value || !Array.isArray(value)) return false;
        
        const totalPrizePool = Number(this.parent.total_prize_pool);
        const entry_fee = Number(this.parent.entry_fee);
        
        const validEntries = value.filter(item => 
          item.from && item.to && item.price !== "" && 
          !isNaN(Number(item.from)) && !isNaN(Number(item.to)) && !isNaN(Number(item.price))
        );
        
        if (validEntries.length === 0) return false;
        
        // Calculate total distributed prize
        let totalDistributed = 0;
        for (const item of validEntries) {
          const from = Number(item.from);
          const to = Number(item.to);
          const price = Number(item.price);
          const count = to - from + 1;
          totalDistributed += price * count;
        }
        
        // For paid contests only, ensure distribution doesn't exceed total prize pool
        if (entry_fee > 0 && totalDistributed > totalPrizePool) {
          return this.createError({
            path: 'winnings',
            message: `Total distributed prize (${totalDistributed}) cannot exceed total prize pool (${totalPrizePool})`,
          });
        }
        
        return true;
      }
    ),
    
  start_time: Yup.date()
    .nullable()
    .required('Start time is required')
    .typeError('Invalid start date'),
    
  end_time: Yup.date()
    .nullable()
    .required('End time is required')
    .min(Yup.ref('start_time'), 'End time must be after start time')
    .typeError('Invalid end date'),
});


export const howtoplaySchema = Yup.object({
  tab: Yup.string()
    .matches(/^[A-Za-z0-9\s]+$/, "Only letters, numbers and spaces are allowed")
    .test(
      "not-empty-after-trim",
      "Tab cannot be only spaces",
      (value) => value && value.trim().length > 0
    )
    .required(MESSAGE.REQUIRED),
});

export const languagemanagerSchema = Yup.object({
  language_type: Yup.string()
    .max(6, "Language type must not exceed 6 characters")
    .matches(
      /^[A-Za-z]+$/,
      "Only letters are allowed (no spaces, numbers, or special characters)"
    )
    .required("Language type is required"),

  name: Yup.string()
    .max(12, "Language name must not exceed 12 characters")
    .matches(
      /^[A-Za-z]+$/,
      "Only letters are allowed (no spaces, numbers, or special characters)"
    )
    .required("Language name is required"),
});

export const faqSchema = Yup.object({
  title: Yup.string().required("Title is required"),
  description: Yup.string().required("Description is required"),
});
export const CreatorEditSchema = Yup.object({
  question: Yup.string().required(MESSAGE.REQUIRED),
  slug: Yup.string().required(MESSAGE.REQUIRED),
});

export const EmailTemplateSchema = Yup.object({
  email: email,
  name: name,
});

export const CmsSchema = Yup.object({
  // title,
  // status,
  title: Yup.string()
    .min(2, "Tital must be longer than 2 characters")
    .max(100, "Tital should not be longer than 100 characters")
    .required(MESSAGE.REQUIRED)
    .matches(/^\S/, "Tital cannot start with a blank space"),
  slug: Yup.string()
    .max(30, "Slug should not be longer than 30 characters")
    .required(MESSAGE.REQUIRED)
    .matches(NOSPACE_REGEX, MESSAGE.NO_SPACE),
});

export const bannerSchema = Yup.object().shape({
  name: Yup.string()
    .required("Name is required")
    .matches(NOSPACE_REGEX, MESSAGE.NO_SPACE)
    .min(2, "Name must be at least 2 characters")
    .max(200, "Name should not be longer than 200 characters"),
  startDate: Yup.date()
    .required("Start date is required")
    .typeError("Start date must be a valid date")
    .test('is-not-past-date', "Start date cannot be in the past", function (value) {
      
      const today = moment().tz('Asia/Kolkata').startOf('day');
      const selectedDate = moment(value).tz('Asia/Kolkata').startOf('day');
      return selectedDate.isSameOrAfter(today, 'day');
    }),
  endDate: Yup.date()
    .required("End date is required")
    .min(Yup.ref("startDate"), "End date must be after start date"),
  description: Yup.string()
    .required("Description is required")
    .min(10, "Description must be at least 10 characters")
    .max(500, "Description should not be longer than 500 characters"),
  image: Yup.mixed().required("Image is required"),
  tournamentId: Yup.string().required("Tournament ID is required"),
  status: Yup.number()
    .required("Status is required")
    .oneOf([0, 1], "Invalid status value"),
});

export const notificationTemplatesSchema = Yup.object().shape({
  title: Yup.string()
    .required("Title is required")
    .matches(NOSPACE_REGEX, MESSAGE.NO_SPACE)
    .min(2, "Title must be at least 2 characters")
    .max(200, "Title should not be longer than 200 characters"),
  notification_type: Yup.string()
    .required("Notification type is required")
    .matches(NOSPACE_REGEX, MESSAGE.NO_SPACE)
    .min(2, "Notification type must be at least 2 characters")
    .max(200, "Notification type should not be longer than 200 characters"),
  content: Yup.string().required(MESSAGE.REQUIRED),
});
